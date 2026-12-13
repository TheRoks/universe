import type { TerrainPoint } from '../../utils/terrainGrid';

export const TerrainProfileInputs = ({ from, to, setFrom, setTo }: {
  from: TerrainPoint;
  to: TerrainPoint;
  setFrom: (point: TerrainPoint) => void;
  setTo: (point: TerrainPoint) => void;
}) => (
  <div className="lunar-profile-inputs">
    {([
      { label: 'A', point: from, set: setFrom },
      { label: 'B', point: to, set: setTo },
    ] as const).map(({ label, point, set }) => (
      <fieldset key={label}>
        <legend className="field-label">Point {label}</legend>
        {[0, 1].map((index) => <label className="field-label" key={index}>{index === 0 ? 'West to east' : 'North to south'}
          <input aria-label={label + (index === 0 ? ' west to east' : ' north to south')} type="range" min="0" max="1" step="0.005" value={point[index]} onChange={(event) => {
            const value = Number(event.target.value);
            set(index === 0 ? [value, point[1]] : [point[0], value]);
          }} />
        </label>)}
      </fieldset>
    ))}
  </div>
);
