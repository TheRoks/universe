import { useState } from 'react';
import { Body, GeoVector, RotationAxis } from 'astronomy-engine';
import { useTime } from '../../hooks/useTime';
import { lunarLandmarks, saturnRings } from '../../data/surfaces';

const saturnOpening = (date: Date) => {
  const pole = RotationAxis(Body.Saturn, date).north;
  const { x, y, z } = GeoVector(Body.Saturn, date, true);
  return Math.asin(Math.max(-1, Math.min(1, -(x * pole.x + y * pole.y + z * pole.z) / Math.hypot(x, y, z))));
};

export const LunarLandmarks = () => {
  const { lunarLandmark, setLunarLandmark, setIsPlaying, setViewMode } = useTime();
  const landmark = lunarLandmarks.find(({ id }) => id === lunarLandmark);
  return (
    <section className="live-measurements surface-notes" aria-labelledby="lunar-landmarks-title">
      <div className="subsection-heading"><h3 id="lunar-landmarks-title">Lunar landmarks</h3></div>
      <label className="field-label" htmlFor="lunar-landmark">Center the Moon on</label>
      <select id="lunar-landmark" value={lunarLandmark ?? ''} onChange={(event) => {
        if (event.target.value) setIsPlaying(false);
        setLunarLandmark(event.target.value || null);
      }}>
        <option value="">Free view</option>
        {lunarLandmarks.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
      {landmark && <p className="source-note">{landmark.description} {Math.abs(landmark.latitude)}° {landmark.latitude > 0 ? 'N' : 'S'}, {Math.abs(landmark.longitude)}° W.</p>}
      <button type="button" className="subtle-button" onClick={() => setViewMode('lunar-terrain')}>Open Tycho terrain atlas</button>
      <a className="source-note" href="https://svs.gsfc.nasa.gov/4720/" target="_blank" rel="noreferrer">LRO color and elevation maps ↗</a>
    </section>
  );
};

export const SaturnRings = ({ date }: { date: Date }) => {
  const [selectedId, setSelectedId] = useState<string>('cassini');
  const selected = saturnRings.find(({ id }) => id === selectedId) ?? saturnRings[2];
  const opening = saturnOpening(date);
  const scale = 134 / saturnRings[3].outer;
  const flattening = Math.max(0.018, Math.abs(Math.sin(opening)));

  return (
    <section className="live-measurements surface-notes" aria-labelledby="saturn-rings-title">
      <div className="subsection-heading"><h3 id="saturn-rings-title">Saturn’s rings</h3></div>
      <svg className="saturn-ring-chart" viewBox="-150 -68 300 136" role="img" aria-label="Saturn ring opening seen from Earth">
        <g transform={`scale(1 ${flattening})`}>
          {saturnRings.map((ring) => (
            <circle key={ring.id} r={(ring.inner + ring.outer) * scale / 2}
              fill="none" stroke={ring.id === selected.id ? '#a6f1f3' : ring.color}
              strokeWidth={(ring.outer - ring.inner) * scale} />
          ))}
        </g>
        <ellipse rx={60_268 * scale} ry={54_364 * scale} fill="#bca385" />
        <path d="M -57 0 H 57" fill="none" stroke="#dac49e" strokeWidth="1.5" />
      </svg>
      <div className="metric-row"><span>Opening from Earth</span><strong>{(Math.abs(opening) * 180 / Math.PI).toFixed(2)}° {opening >= 0 ? 'north' : 'south'}</strong></div>
      <label className="field-label" htmlFor="ring-feature">Inspect a ring or division</label>
      <select id="ring-feature" value={selected.id} onChange={(event) => setSelectedId(event.target.value)}>
        {saturnRings.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
      <div className="metric-row"><span>Radial extent</span><strong>{selected.inner.toLocaleString()}–{selected.outer.toLocaleString()} km</strong></div>
      <a className="source-note" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html" target="_blank" rel="noreferrer">NASA ring measurements ↗</a>
    </section>
  );
};
