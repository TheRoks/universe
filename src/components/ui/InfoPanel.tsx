import { useEffect, useState } from 'react';
import { bodyCatalog, getCatalogBody, getCatalogBodyLabel } from '../../data/bodyCatalog';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { getBodyMeasurements } from '../../utils/measurements';
import type { ScientificValue } from '../../data/bodies';

export const InfoPanel = () => {
  const { focusedBody } = useTime();
  const currentTime = useCurrentTime();
  const [compareBodyId, setCompareBodyId] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isTablet, setIsTablet] = useState(window.innerWidth >= 768 && window.innerWidth < 1024);
  const [isExpanded, setIsExpanded] = useState(!isMobile);
  const bodyData = focusedBody ? getCatalogBody(focusedBody) ?? null : null;
  const compareBody = compareBodyId ? getCatalogBody(compareBodyId) ?? null : null;
  const measurements = bodyData && currentTime ? getBodyMeasurements(bodyData.id, currentTime) : null;
  const compareMeasurements = compareBody && currentTime
    ? getBodyMeasurements(compareBody.id, currentTime)
    : null;

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
      if (!mobile) setIsExpanded(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const responsiveStyles = isMobile
    ? { top: 10, right: 10, left: 10, maxWidth: 'calc(100% - 20px)', padding: '12px', fontSize: '0.85em' }
    : isTablet
      ? { top: 15, right: 15, maxWidth: '280px', padding: '16px', fontSize: '0.9em' }
      : { top: 20, right: 20, maxWidth: '350px', padding: '24px', fontSize: '1em' };

  if (!isExpanded) {
    return (
      <button
        type="button"
        className="mobile-hit-target"
        aria-label={bodyData ? 'Show details for ' + bodyData.name : 'Show solar system information'}
        aria-expanded={false}
        onClick={() => setIsExpanded(true)}
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          padding: '8px 12px',
          background: 'rgba(0,0,0,0.7)',
          color: 'white',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: '20px',
          backdropFilter: 'blur(5px)',
          zIndex: 1000,
          cursor: 'pointer',
          fontSize: '0.9em'
        }}
      >
        ℹ️ {bodyData ? bodyData.name : 'Info'}
      </button>
    );
  }

  if (!bodyData) {
    return (
      <section style={{
        position: 'absolute',
        ...responsiveStyles,
        boxSizing: 'border-box',
        maxHeight: 'calc(100dvh - 20px)',
        overflowY: 'auto',
        color: 'white',
        background: 'rgba(0,0,0,0.7)',
        borderRadius: isMobile ? '8px' : '12px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
      }} aria-label="Solar system help">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <h1 style={{ margin: '0 0 10px 0', fontSize: isMobile ? '1.2em' : '1.5em', background: 'linear-gradient(45deg, #ff00cc, #3333ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Solar System 3D
          </h1>
          {isMobile && (
            <button
              type="button"
              className="mobile-hit-target"
              aria-label="Collapse information panel"
              aria-expanded={isExpanded}
              onClick={() => setIsExpanded(false)}
              style={{ background: 'none', border: 'none', color: '#aaa', fontSize: '1.2em', padding: '0 5px' }}
            >✕</button>
          )}
        </div>
        <ul style={{ margin: 0, paddingLeft: '20px', fontSize: isMobile ? '0.75em' : '0.85em', color: '#aaa' }}>
          <li><strong>Click or tap</strong> a body, or use Search or Focus Target</li>
          <li><strong>Drag</strong> to rotate the view</li>
          <li><strong>Scroll or pinch</strong> to zoom</li>
        </ul>
      </section>
    );
  }

  const titleStyle = {
    margin: '0 0 8px 0',
    fontSize: '2em',
    background: 'linear-gradient(135deg, ' + bodyData.color + ', #ffffff)',
    WebkitBackgroundClip: 'text' as const,
    WebkitTextFillColor: 'transparent' as const,
    fontWeight: 'bold' as const
  };

  return (
    <section
      aria-label={bodyData.name + ' details'}
      style={{
        position: 'absolute',
        ...responsiveStyles,
        boxSizing: 'border-box',
        maxHeight: 'calc(100dvh - 20px)',
        overflowY: 'auto',
        color: 'white',
        background: 'rgba(0,0,0,0.8)',
        borderRadius: isMobile ? '12px' : '16px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.2)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div>
          <h2 style={titleStyle}>{bodyData.name}</h2>
          <div style={{ color: '#aaa', fontSize: '0.75em', marginBottom: '12px' }}>
            {bodyData.kind === 'dwarf-planet' ? 'Dwarf planet' : bodyData.kind[0].toUpperCase() + bodyData.kind.slice(1)}
            {bodyData.parentName ? ' · Orbits ' + bodyData.parentName : ''}
          </div>
        </div>
        {isMobile && (
          <button
            type="button"
            className="mobile-hit-target"
            aria-label="Collapse information panel"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(false)}
            style={{ background: 'none', border: 'none', color: '#aaa', fontSize: '1.5em', padding: '0 5px', marginTop: '-5px' }}
          >✕</button>
        )}
      </div>

      {bodyData.description && (
        <p style={{
          margin: '0 0 16px 0',
          fontSize: '0.95em',
          color: '#ddd',
          fontStyle: 'italic',
          borderLeft: '3px solid ' + bodyData.color,
          paddingLeft: '12px'
        }}>
          {bodyData.description}
        </p>
      )}

      <div style={{
        margin: '0 0 14px',
        padding: '8px',
        borderRadius: '6px',
        background: 'rgba(255,255,255,0.06)',
        color: '#bbb',
        fontSize: '0.75em',
        lineHeight: 1.4
      }}>
        <div><strong style={{ color: '#ddd' }}>Motion:</strong> {bodyData.motionModel}</div>
        <div style={{ marginTop: '4px' }}>{bodyData.dataSourceNote}</div>
        {bodyData.validityNote && <div style={{ marginTop: '4px' }}>{bodyData.validityNote}</div>}
        {bodyData.coordinateFrame && <div style={{ marginTop: '4px' }}>Frame: {bodyData.coordinateFrame}</div>}
        {bodyData.sourceUrl && (
          <a href={bodyData.sourceUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '5px', color: '#8bcfff' }}>
            Open data source
          </a>
        )}
      </div>

      <div style={{ fontSize: '0.9em' }}>
        {bodyData.physicalProperties?.meanRadius && <ScientificMetric label="Mean radius" property={bodyData.physicalProperties.meanRadius} />}
        {bodyData.physicalProperties?.meanDiameter && <ScientificMetric label="Mean diameter" property={bodyData.physicalProperties.meanDiameter} />}
        {bodyData.physicalProperties?.approximateDiameter && <ScientificMetric label="Approx. nucleus diameter" property={bodyData.physicalProperties.approximateDiameter} />}
        {bodyData.physicalProperties?.mass && <ScientificMetric label="Mass" property={bodyData.physicalProperties.mass} />}
        {bodyData.physicalProperties?.meanTemperature && <ScientificMetric label="Mean temperature" property={bodyData.physicalProperties.meanTemperature} />}
        {bodyData.physicalProperties?.siderealRotation && <ScientificMetric label="Sidereal rotation period" property={bodyData.physicalProperties.siderealRotation} />}

        {bodyData.moonNames && bodyData.moonNames.length > 0 && (
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ color: '#aaa', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
              Configured moons: {bodyData.moonNames.length}
            </span>
            <div style={{ color: '#ccc', fontSize: '0.85em' }}>
              {bodyData.moonNames.join(', ')}
            </div>
          </div>
        )}
      </div>

      {measurements && (
        <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ color: '#ddd', fontSize: '0.8em', marginBottom: '8px' }}>
            At {currentTime ? currentTime.toISOString().replace('T', ' ').slice(0, 19) + ' UTC' : 'the selected date'}
          </div>
          <Metric label="Distance from Sun" value={measurements.distanceFromSunAu.toFixed(4) + ' AU'} />
          <Metric label="Distance from Earth" value={measurements.distanceFromEarthAu.toFixed(4) + ' AU'} />
          {measurements.speedKilometersPerSecond !== undefined && (
            <Metric
              label={measurements.speedFrame === 'heliocentric'
                ? 'Orbital speed (heliocentric)'
                : 'Orbital speed (' + measurements.speedFrame + ')'}
              value={measurements.speedKilometersPerSecond.toFixed(2) + ' km/s'}
            />
          )}
          {measurements.illuminatedFraction !== undefined && (
            <Metric
              label="Illuminated as seen from Earth"
              value={(measurements.illuminatedFraction * 100).toFixed(0) + '%'}
            />
          )}
        </div>
      )}
      {bodyData.validityNote && !measurements && (
        <div role="status" style={{ marginTop: '12px', color: '#f0d28c', fontSize: '0.8em' }}>
          No sampled position is available at the selected date. {bodyData.validityNote}
        </div>
      )}

      <details style={{
        marginTop: '12px',
        paddingTop: '10px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        fontSize: '0.85em'
      }}>
        <summary className="mobile-hit-target" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: '#ddd' }}>Compare with another body</summary>
        <label htmlFor="compare-body" style={{ display: 'block', margin: '8px 0 4px', color: '#aaa' }}>
          Select a second body
        </label>
        <select
          className="mobile-hit-target"
          id="compare-body"
          value={compareBodyId}
          onChange={(event) => setCompareBodyId(event.target.value)}
          style={{
            boxSizing: 'border-box',
            width: '100%',
            padding: '6px',
            borderRadius: '4px',
            border: '1px solid #555',
            background: '#222',
            color: 'white'
          }}
        >
          <option value="">Choose a body</option>
          {bodyCatalog.filter((body) => body.id !== bodyData.id).map((body) => (
            <option key={body.id} value={body.id}>{getCatalogBodyLabel(body)}</option>
          ))}
        </select>
        {compareBody && (
          <div style={{ marginTop: '10px' }}>
            {bodyData.physicalProperties?.meanRadius && compareBody.physicalProperties?.meanRadius && (
              <>
                <ScientificMetric label={bodyData.name + ' mean radius'} property={bodyData.physicalProperties.meanRadius} />
                <ScientificMetric label={compareBody.name + ' mean radius'} property={compareBody.physicalProperties.meanRadius} />
                <Metric
                  label="Mean-radius ratio"
                  value={bodyData.physicalProperties.meanRadius.value >= compareBody.physicalProperties.meanRadius.value
                    ? bodyData.name + ' is ' + (bodyData.physicalProperties.meanRadius.value / compareBody.physicalProperties.meanRadius.value).toFixed(2) + '× larger'
                    : compareBody.name + ' is ' + (compareBody.physicalProperties.meanRadius.value / bodyData.physicalProperties.meanRadius.value).toFixed(2) + '× larger'}
                />
              </>
            )}
            {bodyData.physicalProperties?.mass && <ScientificMetric label={bodyData.name + ' mass'} property={bodyData.physicalProperties.mass} />}
            {compareBody.physicalProperties?.mass && <ScientificMetric label={compareBody.name + ' mass'} property={compareBody.physicalProperties.mass} />}
            {measurements && compareMeasurements && (
              <>
                <Metric label={bodyData.name + ' distance from Sun'} value={measurements.distanceFromSunAu.toFixed(3) + ' AU'} />
                <Metric label={compareBody.name + ' distance from Sun'} value={compareMeasurements.distanceFromSunAu.toFixed(3) + ' AU'} />
              </>
            )}
          </div>
        )}
      </details>

      <div style={{
        marginTop: '12px',
        paddingTop: '10px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        fontSize: '0.75em',
        color: '#888',
        textAlign: 'center'
      }}>
        Search for another body or choose Free Camera to explore
      </div>
    </section>
  );
};

const Metric = ({ label, value }: { label: string; value: string }) => (
  <div className="info-row">
    <span style={{ color: '#aaa', fontWeight: '500' }}>{label}:</span>
    <span className="info-row-value" style={{ color: '#fff', fontWeight: '600' }}>{value}</span>
  </div>
);

const formatScientificValue = ({ value, unit }: ScientificValue): string => {
  if (unit === 'kg') return `${value.toExponential(3)} kg`;
  if (unit === 'km') return `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })} km`;
  if (unit === '°C') return `${value.toFixed(0)} °C`;
  return `${Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 2 })} h${value < 0 ? ' (retrograde)' : ''}`;
};

const ScientificMetric = ({ label, property }: { label: string; property: ScientificValue }) => (
  <div className="info-row">
    <span style={{ color: '#aaa', fontWeight: '500' }}>{label}:</span>
    <span className="info-row-value" style={{ color: '#fff', fontWeight: '600' }}>
      {formatScientificValue(property)}{' '}
      <a href={property.sourceUrl} target="_blank" rel="noreferrer" title={property.sourceNote} aria-label={`Source for ${label}`} style={{ color: '#8bcfff', fontSize: '0.75em', whiteSpace: 'nowrap' }}>source</a>
      {property.sourceNote && <span style={{ display: 'block', color: '#9daebb', fontSize: '0.75em', fontWeight: 'normal' }}>{property.sourceNote}</span>}
    </span>
  </div>
);
