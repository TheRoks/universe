import { ShareExperience } from './ShareExperience';
import { useEffect, useMemo, useState } from 'react';
import { LunarTerrainCanvas } from '../3d/LunarTerrainCanvas';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { lunarProfile, lunarSun, readLunarHeights, type TerrainPoint } from '../../utils/lunarTerrain';

const day = 86_400_000;

export const LunarTerrainAtlas = () => {
  const date = useCurrentTime();
  return date ? <AtlasAt initialTime={date.getTime()} /> : null;
};

const AtlasAt = ({ initialTime }: { initialTime: number }) => {
  const { setViewMode, setSimulationTime, setFocusedBody, setIsPlaying } = useTime();
  const [heights, setHeights] = useState<Float32Array | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [stamp, setStamp] = useState(initialTime);
  const [anchor, setAnchor] = useState(initialTime);
  const [colored, setColored] = useState(true);
  const [exaggerated, setExaggerated] = useState(true);
  const [from, setFrom] = useState<TerrainPoint>([0.21, 0.51]);
  const [to, setTo] = useState<TerrainPoint>([0.76, 0.51]);
  const [pickEnd, setPickEnd] = useState<'a' | 'b'>('a');
  const profile = useMemo(() => heights ? lunarProfile(heights, from, to) : null, [from, heights, to]);
  const sun = useMemo(() => lunarSun(new Date(stamp)), [stamp]);
  const sunElevation = Math.asin(sun.y) * 180 / Math.PI;

  useEffect(() => {
    const controller = new AbortController();
    fetch(import.meta.env.BASE_URL + 'data/tycho-lola.bin', { signal: controller.signal }).then((response) => {
      if (!response.ok) throw new Error('Lunar data unavailable');
      return response.arrayBuffer();
    }).then((buffer) => {
      if (!controller.signal.aborted) setHeights(readLunarHeights(buffer));
    }).catch(() => {
      if (!controller.signal.aborted) setLoadError(true);
    });
    return () => controller.abort();
  }, []);

  const setDawn = () => {
    const hour = day / 24;
    let previous = lunarSun(new Date(stamp - hour)).y;
    for (let offset = 0; offset <= 30 * day; offset += hour) {
      const current = lunarSun(new Date(stamp + offset)).y;
      if (current > 0.1 && previous <= 0.1) {
        setAnchor(stamp + offset);
        setStamp(stamp + offset);
        return;
      }
      previous = current;
    }
  };

  const profileHeights = profile?.points.map(({ height }) => height) ?? [];
  const min = Math.min(...profileHeights);
  const max = Math.max(...profileHeights);
  const scale = Math.max(0.1, max - min);

  return (
    <section className="eclipse-replay lunar-atlas" aria-labelledby="lunar-atlas-title">
      <header className="replay-header">
        <div><p className="eyebrow">Moon · terrain atlas</p><h1 id="lunar-atlas-title">Tycho crater</h1></div>
        <button type="button" className="subtle-button" onClick={() => {
          setIsPlaying(false);
          setSimulationTime(new Date(stamp));
          setFocusedBody('moon');
          setViewMode('solar-system');
        }}>Open Moon in Orbit</button>
      </header>
      {loadError ? <p className="notice-card" role="status">Tycho elevation data could not be loaded.</p> : heights && profile ? (
        <>
          <div className="comparison-switches" role="group" aria-label="Terrain display">
            <button type="button" className="subtle-button" aria-pressed={colored} onClick={() => setColored(true)}>Elevation colors</button>
            <button type="button" className="subtle-button" aria-pressed={!colored} onClick={() => setColored(false)}>Natural color</button>
            <button type="button" className="subtle-button" aria-pressed={exaggerated} onClick={() => setExaggerated(!exaggerated)}>3× vertical relief</button>
          </div>
          <div className="lunar-atlas-scene">
            <LunarTerrainCanvas heights={heights} profile={profile.points} sun={sun} exaggeration={exaggerated ? 3 : 1}
              colored={colored} onPick={(point) => {
                if (pickEnd === 'a') { setFrom(point); setPickEnd('b'); }
                else { setTo(point); setPickEnd('a'); }
              }} />
          </div>
          <div className="comparison-switches" role="group" aria-label="Profile point to place on terrain">
            <button type="button" className="subtle-button" aria-pressed={pickEnd === 'a'} onClick={() => setPickEnd('a')}>Place A</button>
            <button type="button" className="subtle-button" aria-pressed={pickEnd === 'b'} onClick={() => setPickEnd('b')}>Place B</button>
          </div>
          <p className="source-note">Click the terrain to place A or B, or adjust the coordinates below.</p>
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
          <figure className="lunar-profile">
            <svg viewBox="0 0 640 86" role="img" aria-label="Measured elevation profile between points A and B">
              <path d="M37 18H622 M37 62H622" stroke="#304958" />
              <text x="34" y="21" textAnchor="end">{max.toFixed(1)} km</text>
              <text x="34" y="65" textAnchor="end">{min.toFixed(1)} km</text>
              <path d={profile.points.map(({ height }, index) => (index ? 'L' : 'M') + (37 + index * 585 / 96).toFixed(2) + ' ' + (62 - (height - min) * 44 / scale).toFixed(2)).join(' ')}
                fill="none" stroke="#83e9df" strokeWidth="2" />
              <text x="37" y="80">A</text><text x="622" y="80" textAnchor="end">B</text>
            </svg>
            <figcaption>{profile.distance.toFixed(1)} km across · {(max - min).toFixed(2)} km elevation range. Heights are relative to the 1,737.4 km lunar reference radius.</figcaption>
          </figure>
          <div className="lunar-sun-time">
            <label className="field-label">Sunlight · {new Date(stamp).toISOString().slice(0, 16).replace('T', ' ')} UTC
              <input aria-label="Lunar sunlight date" type="range" min={anchor - 7 * day} max={anchor + 7 * day} step={30 * 60_000} value={stamp} onChange={(event) => setStamp(Number(event.target.value))} />
            </label>
            <span className="source-note">Sun altitude {sunElevation.toFixed(1)}°</span>
            <button type="button" className="subtle-button" onClick={setDawn}>Jump to low morning Sun</button>
          </div>
          <p className="source-note">Profile elevations use LOLA measurements without vertical exaggeration. The 3D terrain and sunlight use a local approximation.</p>
        </>
      ) : <p className="notice-card" role="status">Loading LOLA terrain…</p>}
      <a className="source-note" href="https://svs.gsfc.nasa.gov/4720/" target="_blank" rel="noreferrer">NASA Scientific Visualization Studio · LROC and LOLA ↗</a>
      <ShareExperience timestamp={stamp} />
    </section>
  );
};
