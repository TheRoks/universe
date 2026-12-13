import { lazy, Suspense, useState } from 'react';
import type { CSSProperties } from 'react';
import { bodyCatalog, getCatalogBody, getCatalogBodyLabel } from '../../data/bodyCatalog';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { solarScopeSource, legacyMapSource } from '../../data/surfaces';
import { missions } from '../../data/missions';
import { TimeComparison } from './TimeComparison';
import { LunarLandmarks, SaturnRings } from './WorldCloseup';
import { EarthDaylight } from './EarthDaylight';
import { getBodyMeasurements } from '../../utils/measurements';
import type { PhysicalProperties, ScientificValue } from '../../data/bodies';

const MissionReplay = lazy(() => import('./MissionReplay').then((module) => ({ default: module.MissionReplay })));

interface InfoPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onCompare: (first: string, second: string) => void;
}

const kindLabels: Record<string, string> = {
  star: 'Star', planet: 'Planet', moon: 'Natural satellite', 'dwarf-planet': 'Dwarf planet',
  comet: 'Comet', spacecraft: 'Spacecraft'
};

export const InfoPanel = ({ isOpen, onClose, onCompare }: InfoPanelProps) => {
  const { focusedBody, setViewMode } = useTime();
  const currentTime = useCurrentTime();
  const [compareBodyId, setCompareBodyId] = useState('');
  const bodyData = focusedBody ? getCatalogBody(focusedBody) ?? null : null;
  const mission = bodyData?.kind === 'spacecraft' ? missions.find(({ id }) => id === bodyData.id) : undefined;
  const compareBody = compareBodyId ? getCatalogBody(compareBodyId) ?? null : null;
  const measurements = bodyData && currentTime ? getBodyMeasurements(bodyData.id, currentTime) : null;
  const compareMeasurements = compareBody && currentTime
    ? getBodyMeasurements(compareBody.id, currentTime)
    : null;

  return (
    <aside className={`glass-panel inspector-panel${isOpen ? ' is-open' : ''}`} aria-label={bodyData ? `${bodyData.name} details` : 'Solar system guide'}>
      {!bodyData ? (
        <div className="welcome-card">
          <div className="panel-heading">
            <div><span className="eyebrow">Your window to the cosmos</span><h2>Explore the Solar System</h2></div>
            <button className="icon-button panel-close" type="button" onClick={onClose} aria-label="Close guide">×</button>
          </div>
          <p>Choose a world to follow its path, inspect its properties, and see how the system changes over time.</p>
          <div className="gesture-list">
            <span><kbd>Drag</kbd> rotate</span><span><kbd>Scroll</kbd> zoom</span><span><kbd>Click</kbd> inspect</span>
          </div>
          <div className="welcome-footnote"><span className="status-dot" /> Positions update with the selected date</div>
        </div>
      ) : (
        <div className="inspector-content">
          <div className="body-heading">
            <span className="body-kicker"><span className="body-accent" style={{ '--body-accent': bodyData.color } as CSSProperties} />
              {kindLabels[bodyData.kind] ?? bodyData.kind}{bodyData.parentName ? ` · Orbits ${bodyData.parentName}` : ''}
            </span>
            <div className="body-title-row">
              <h2>{bodyData.name}</h2>
              <button className="icon-button panel-close" type="button" onClick={onClose} aria-label="Close details">×</button>
            </div>
            {bodyData.description && <p className="body-description">{bodyData.description}</p>}
          </div>

          {bodyData.id === 'earth' && <EarthDaylight currentTime={currentTime} onOpenSky={onClose} />}

          {bodyData.id === 'moon' && <LunarLandmarks />}
          {bodyData.id === 'mars' && <button type="button" className="subtle-button" onClick={() => setViewMode('mars-terrain')}>Explore Olympus Mons</button>}
          {bodyData.id === 'mars' && <button type="button" className="subtle-button" onClick={() => {
            onClose();
            setViewMode('mars-horizon');
          }}>Descend to Gale Crater</button>}
          {bodyData.id === 'jupiter' && <button type="button" className="subtle-button" onClick={() => {
            onClose();
            setViewMode('jupiter-telescope');
          }}>Open Jupiter telescope</button>}
          {bodyData.id === 'saturn' && currentTime && <SaturnRings date={currentTime} />}

          {(bodyData.id === 'earth' || bodyData.id === 'venus') && currentTime && <TimeComparison body={bodyData.id} date={currentTime} />}

          {mission && currentTime && (
            <Suspense fallback={<p role="status">Loading mission replay…</p>}>
              <MissionReplay mission={mission} date={currentTime} earthDistance={measurements?.distanceFromEarthAu} />
            </Suspense>
          )}

          <div className="scene-evidence" aria-label="How this view is made">
            {bodyData.id === 'earth' || bodyData.id === 'moon' ? <span>NASA surface imagery</span>
              : ['planet', 'star'].includes(bodyData.kind) ? <a href={solarScopeSource} target="_blank" rel="noreferrer">Processed surface map ↗</a>
                : ['moon', 'dwarf-planet'].includes(bodyData.kind) ? <span>Illustrative lunar texture</span> : null}
            <span>{bodyData.kind === 'spacecraft' || bodyData.kind === 'comet' ? 'Sampled trajectory' : 'Modeled motion'}</span>
            {['earth', 'saturn', 'uranus'].includes(bodyData.id) && <a href={legacyMapSource} target="_blank" rel="noreferrer">Cloud, relief or ring assets ↗</a>}
          </div>

          <KeyFacts properties={bodyData.physicalProperties} />

          {measurements && (
            <section className="live-measurements" aria-label="Measurements for the selected date">
              <div className="subsection-heading">
                <div><span className="eyebrow">Live data</span><h3>At this date</h3></div>
                <time dateTime={currentTime?.toISOString()}>{currentTime ? `${currentTime.toISOString().slice(0, 10)} UTC` : ''}</time>
              </div>
              <Metric label="Distance from Sun" value={`${measurements.distanceFromSunAu.toFixed(4)} AU`} />
              <Metric label="Distance from Earth" value={`${measurements.distanceFromEarthAu.toFixed(4)} AU`} />
              {measurements.speedKilometersPerSecond !== undefined && (
                <Metric
                  label={measurements.speedFrame === 'heliocentric' ? 'Orbital speed' : `Orbital speed · ${measurements.speedFrame}`}
                  value={`${measurements.speedKilometersPerSecond.toFixed(2)} km/s`}
                />
              )}
              {measurements.illuminatedFraction !== undefined && (
                <Metric label="Illuminated from Earth" value={`${(measurements.illuminatedFraction * 100).toFixed(0)}%`} />
              )}
            </section>
          )}

          {bodyData.validityNote && !measurements && (
            <div className="notice-card" role="status">No sampled position is available at this date. {bodyData.validityNote}</div>
          )}

          {bodyData.moonNames && bodyData.moonNames.length > 0 && (
            <section className="moon-summary">
              <span className="eyebrow">Moons in this view · {bodyData.moonNames.length}</span>
              <p>{bodyData.moonNames.join(' · ')}</p>
            </section>
          )}

          {bodyData.physicalProperties && <PhysicalDetails properties={bodyData.physicalProperties} />}

          <details className="tool-disclosure inspector-disclosure">
            <summary><span className="summary-icon" aria-hidden="true">⌁</span> Model &amp; sources</summary>
            <div className="provenance-copy">
              <p><strong>Motion model</strong>{bodyData.motionModel}</p>
              <p>{bodyData.dataSourceNote}</p>
              {bodyData.coordinateFrame && <p><strong>Coordinate frame</strong>{bodyData.coordinateFrame}</p>}
              {bodyData.validityNote && <p><strong>Coverage</strong>{bodyData.validityNote}</p>}
              {bodyData.sourceUrl && <a href={bodyData.sourceUrl} target="_blank" rel="noreferrer">Open data source <span aria-hidden="true">↗</span></a>}
            </div>
          </details>

          <details className="tool-disclosure inspector-disclosure">
            <summary><span className="summary-icon" aria-hidden="true">⇄</span> Compare worlds</summary>
            <label className="field-label" htmlFor="compare-body">Choose a second object</label>
            <select id="compare-body" value={compareBodyId} onChange={(event) => setCompareBodyId(event.target.value)}>
              <option value="">Select a body</option>
              {bodyCatalog.filter((body) => body.id !== bodyData.id).map((body) => (
                <option key={body.id} value={body.id}>{getCatalogBodyLabel(body)}</option>
              ))}
            </select>
            {bodyData.physicalProperties?.meanRadius && compareBody?.physicalProperties?.meanRadius && compareBody.id !== bodyData.id && (
              <button type="button" className="subtle-button compare-at-scale" onClick={() => onCompare(bodyData.id, compareBody.id)}>View side by side</button>
            )}
            {compareBody && <Comparison body={bodyData} compareBody={compareBody} measurements={measurements} compareMeasurements={compareMeasurements} />}
          </details>
        </div>
      )}
    </aside>
  );
};

const KeyFacts = ({ properties }: { properties?: PhysicalProperties }) => {
  if (!properties) return null;
  const facts = [
    properties.meanRadius && { label: 'Mean radius', property: properties.meanRadius },
    properties.mass && { label: 'Mass', property: properties.mass },
    properties.meanTemperature && { label: 'Temperature', property: properties.meanTemperature }
  ].filter((fact): fact is { label: string; property: ScientificValue } => Boolean(fact));
  if (facts.length === 0) return null;
  return (
    <div className="fact-grid">
      {facts.map((fact) => (
        <div className="fact-card" key={fact.label}>
          <span>{fact.label}</span>
          <strong>{formatScientificValue(fact.property)}</strong>
          {fact.property.sourceNote && <small>{fact.property.sourceNote}</small>}
          <a href={fact.property.sourceUrl} target="_blank" rel="noreferrer" aria-label={fact.label + ' source'}>Source ↗</a>
        </div>
      ))}
    </div>
  );
};

const PhysicalDetails = ({ properties }: { properties: PhysicalProperties }) => {
  const rows: [string, ScientificValue | undefined][] = [
    ['Mean diameter', properties.meanDiameter],
    ['Approximate nucleus diameter', properties.approximateDiameter],
    ['Sidereal rotation', properties.siderealRotation]
  ] as const;
  const availableRows = rows.filter((row): row is [string, ScientificValue] => Boolean(row[1]));
  const hasExtraSources = Object.values(properties).some((property) => property?.sourceNote);
  if (availableRows.length === 0 && !hasExtraSources) return null;
  return (
    <details className="tool-disclosure inspector-disclosure">
      <summary><span className="summary-icon" aria-hidden="true">⊙</span> More physical properties</summary>
      {availableRows.map(([label, property]) => <ScientificMetric key={label} label={label} property={property} />)}
      {hasExtraSources && <p className="source-note">Additional context and uncertainty are described by the cited source where available.</p>}
    </details>
  );
};

const Metric = ({ label, value }: { label: string; value: string }) => (
  <div className="metric-row"><span>{label}</span><strong>{value}</strong></div>
);

const formatScientificValue = ({ value, unit }: ScientificValue): string => {
  if (unit === 'kg') return `${value.toExponential(3)} kg`;
  if (unit === 'km') return `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })} km`;
  if (unit === '°C') return `${value.toFixed(0)} °C`;
  return `${Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 2 })} h${value < 0 ? ' retrograde' : ''}`;
};

const ScientificMetric = ({ label, property }: { label: string; property: ScientificValue }) => (
  <div className="metric-row scientific-metric">
    <span>{label}</span>
    <strong>{formatScientificValue(property)} <a href={property.sourceUrl} target="_blank" rel="noreferrer" title={property.sourceNote} aria-label={`Source for ${label}`}>↗</a>{property.sourceNote && <small>{property.sourceNote}</small>}</strong>
  </div>
);

const Comparison = ({
  body,
  compareBody,
  measurements,
  compareMeasurements
}: {
  body: NonNullable<ReturnType<typeof getCatalogBody>>;
  compareBody: NonNullable<ReturnType<typeof getCatalogBody>>;
  measurements: ReturnType<typeof getBodyMeasurements> | null;
  compareMeasurements: ReturnType<typeof getBodyMeasurements> | null;
}) => {
  const firstRadius = body.physicalProperties?.meanRadius?.value;
  const secondRadius = compareBody.physicalProperties?.meanRadius?.value;
  return (
    <div className="comparison-card">
      <div className="comparison-names"><strong>{body.name}</strong><span>vs</span><strong>{compareBody.name}</strong></div>
      {firstRadius !== undefined && secondRadius !== undefined && (
        <Metric label="Radius ratio" value={`${(Math.max(firstRadius, secondRadius) / Math.min(firstRadius, secondRadius)).toFixed(2)}×`} />
      )}
      {measurements && compareMeasurements && <Metric label="Sun distance" value={`${measurements.distanceFromSunAu.toFixed(3)} / ${compareMeasurements.distanceFromSunAu.toFixed(3)} AU`} />}
      {body.physicalProperties?.mass && <ScientificMetric label={`${body.name} mass`} property={body.physicalProperties.mass} />}
      {compareBody.physicalProperties?.mass && <ScientificMetric label={`${compareBody.name} mass`} property={compareBody.physicalProperties.mass} />}
    </div>
  );
};
