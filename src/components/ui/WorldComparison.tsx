import { ShareExperience } from './ShareExperience';
import { useState } from 'react';
import { bodyCatalog, getCatalogBodyLabel } from '../../data/bodyCatalog';
import { ComparisonWorlds } from '../3d/ComparisonWorlds';
import { useTime } from '../../hooks/useTime';
import { getWorldComparison, type ComparisonMetric } from '../../utils/worldComparison';

const eligible = bodyCatalog.filter((body) => body.physicalProperties?.meanRadius);
const earth = eligible.find(({ id }) => id === 'earth')!;
const metrics: { id: ComparisonMetric; name: string; unit: string; digits: number }[] = [
  { id: 'diameter', name: 'Mean diameter', unit: 'km', digits: 1 },
  { id: 'gravity', name: 'Gravity', unit: 'm/s²', digits: 2 },
  { id: 'day', name: 'Day length', unit: 'h', digits: 1 },
];

export const WorldComparison = ({ initial }: { initial: readonly [string, string] }) => {
  const { setViewMode, viewOptions } = useTime();
  const shared = viewOptions?.view === 'world-comparison' ? viewOptions : undefined;
  const worlds = shared?.worlds ?? initial;
  const [leftId, setLeftId] = useState(worlds[0]);
  const [rightId, setRightId] = useState(worlds[1]);
  const [withEarth, setWithEarth] = useState(shared?.withEarth ?? false);
  const [metric, setMetric] = useState<ComparisonMetric>(shared?.metric ?? 'diameter');
  const left = eligible.find(({ id }) => id === leftId) ?? earth;
  const right = eligible.find(({ id }) => id === rightId) ?? eligible.find(({ id }) => id === 'jupiter')!;
  const hasEarth = left.id === 'earth' || right.id === 'earth';
  const bodies = withEarth && !hasEarth ? [left, right, earth] : [left, right];
  const options = metrics.find(({ id }) => id === metric) ?? metrics[0];
  const values = bodies.map((body) => ({ body, value: getWorldComparison(body, metric) }));
  const max = Math.max(0, ...values.map(({ value }) => value ?? 0));
  const bigger = left.physicalProperties!.meanRadius!.value >= right.physicalProperties!.meanRadius!.value ? left : right;
  const smaller = bigger === left ? right : left;
  const factor = bigger.physicalProperties!.meanRadius!.value / smaller.physicalProperties!.meanRadius!.value;
  const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: options.digits });

  return (
    <section className="eclipse-replay world-comparison" aria-labelledby="world-comparison-title">
      <header className="replay-header">
        <div><p className="eyebrow">Solar system</p><h1 id="world-comparison-title">Compare worlds</h1></div>
        <button type="button" className="subtle-button" onClick={() => setViewMode('solar-system')}>Return to Orbit</button>
      </header>

      <div className="world-comparison-inputs">
        <label className="field-label">First world
          <select value={left.id} onChange={(event) => setLeftId(event.target.value)}>
            {eligible.filter(({ id }) => id !== right.id).map((body) => <option key={body.id} value={body.id}>{getCatalogBodyLabel(body)}</option>)}
          </select>
        </label>
        <label className="field-label">Second world
          <select value={right.id} onChange={(event) => setRightId(event.target.value)}>
            {eligible.filter(({ id }) => id !== left.id).map((body) => <option key={body.id} value={body.id}>{getCatalogBodyLabel(body)}</option>)}
          </select>
        </label>
        <label className="world-comparison-earth"><input type="checkbox" checked={hasEarth || withEarth} disabled={hasEarth} onChange={(event) => setWithEarth(event.target.checked)} /> Include Earth reference</label>
      </div>

      <figure className="world-comparison-figure" aria-label="Worlds on the same physical diameter scale">
        <div className="world-comparison-scene"><ComparisonWorlds bodies={bodies} /></div>
        <div className="world-comparison-names" style={{ gridTemplateColumns: `repeat(${bodies.length}, minmax(0, 1fr))` }}>
          {bodies.map((body) => <strong key={body.id}>{body.name}</strong>)}
        </div>
        <figcaption>{bigger.name} is {factor.toFixed(2)}× the diameter of {smaller.name}. All globes use one scale.</figcaption>
      </figure>

      <div className="world-comparison-metrics">
        <div className="comparison-switches" role="group" aria-label="Measurement to compare">
          {metrics.map((item) => <button type="button" className="subtle-button" key={item.id} aria-pressed={metric === item.id} onClick={() => setMetric(item.id)}>{item.name}</button>)}
        </div>
        <dl aria-label={options.name}>
          {values.map(({ body, value }) => (
            <div className="world-comparison-metric" key={body.id}>
              <dt>{body.name}</dt>
              <dd>
                <span>{value === undefined ? 'Unavailable' : `${formatter.format(value)} ${options.unit}`}</span>
                {value !== undefined && max > 0 && <span className="world-comparison-meter" aria-hidden="true"><span style={{ width: `${value / max * 100}%` }} /></span>}
              </dd>
            </div>
          ))}
        </dl>
        {metric === 'gravity' && <p className="source-note">Gravity is estimated from mass and mean radius. The estimate excludes centrifugal acceleration and local differences.</p>}
        {metric === 'day' && <p className="source-note">Time from one solar noon to the next. Giant planets use their adopted rotation periods. <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html" target="_blank" rel="noreferrer">NASA fact sheet ↗</a></p>}
      </div>
      <ShareExperience options={{ view: 'world-comparison', worlds: [left.id, right.id], metric, withEarth }} />
    </section>
  );
};
