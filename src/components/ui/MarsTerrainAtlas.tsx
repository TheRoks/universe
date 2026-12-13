import { useEffect, useMemo, useState } from 'react';
import { Vector3 } from 'three';
import { TerrainCanvas } from '../3d/TerrainCanvas';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { marsProfile, olympus, olympusCaldera, olympusMeasurements, olympusSun, readMarsHeights } from '../../utils/marsTerrain';
import { nearestProfileIndex, terrainDimensions, type TerrainPoint } from '../../utils/terrainGrid';
import { ShareExperience } from './ShareExperience';
import { TerrainFieldGuide } from './TerrainFieldGuide';
import { TerrainProfile } from './TerrainProfile';
import { TerrainProfileInputs } from './TerrainProfileInputs';

const hour = 3_600_000;
const reliefLight = new Vector3(-0.65, 0.42, 0.45).normalize();
const palette = ['#463647', '#f4cc87', '#9d4e41'] as const;
const { width, depth } = terrainDimensions(olympus);
const scale = Math.max(width, depth) / 240;

export const MarsTerrainAtlas = () => {
  const date = useCurrentTime();
  return date ? <OlympusAt initial={date.getTime()} /> : null;
};

const OlympusAt = ({ initial }: { initial: number }) => {
  const { setFocusedBody, setSimulationTime, setIsPlaying, setViewMode } = useTime();
  const [stamp, setStamp] = useState(initial);
  const [heights, setHeights] = useState<Float32Array | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [from, setFrom] = useState<TerrainPoint>([0.10, olympusCaldera[1]]);
  const [to, setTo] = useState<TerrainPoint>([0.90, olympusCaldera[1]]);
  const [exaggerated, setExaggerated] = useState(true);
  const [sceneLight, setSceneLight] = useState(false);
  const [pickEnd, setPickEnd] = useState<'a' | 'b' | 'inspect'>('inspect');
  const [showContours, setShowContours] = useState(false);
  const [profileIndex, setProfileIndex] = useState(48);
  const profile = useMemo(() => heights ? marsProfile(heights, from, to) : null, [from, heights, to]);
  const terrain = useMemo(() => heights ? olympusMeasurements(heights) : null, [heights]);
  const sun = useMemo(() => sceneLight ? olympusSun(new Date(stamp)) : reliefLight, [sceneLight, stamp]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(import.meta.env.BASE_URL + 'data/olympus-mola.bin', { signal: controller.signal }).then((response) => {
      if (!response.ok) throw new Error('Mars terrain unavailable');
      return response.arrayBuffer();
    }).then((buffer) => {
      if (!controller.signal.aborted) setHeights(readMarsHeights(buffer));
    }).catch(() => {
      if (!controller.signal.aborted) setLoadError(true);
    });
    return () => controller.abort();
  }, []);

  const setTransect = (point: TerrainPoint) => {
    setFrom([0.10, point[1]]);
    setTo([0.90, point[1]]);
  };

  const selectPoint = (point: TerrainPoint) => {
    if (pickEnd === 'inspect') {
      if (profile) setProfileIndex(nearestProfileIndex(olympus, profile.points, point));
      return;
    }
    if (pickEnd === 'a') setFrom(point);
    else setTo(point);
    setPickEnd(pickEnd === 'a' ? 'b' : 'a');
  };

  return (
    <section className="eclipse-replay olympus-atlas" aria-labelledby="olympus-title">
      <header className="replay-header">
        <div><p className="eyebrow">Mars · MOLA terrain</p><h1 id="olympus-title">Olympus Mons</h1></div>
        <button type="button" className="subtle-button" onClick={() => {
          setIsPlaying(false);
          setSimulationTime(new Date(stamp));
          setFocusedBody('mars');
          setViewMode('solar-system');
        }}>Open Mars in Orbit</button>
      </header>
      {loadError ? <p className="notice-card" role="status">Olympus Mons elevation data could not be loaded.</p> : heights && terrain && profile ? (
        <>
          <dl className="apophis-metrics olympus-metrics">
            <div><dt>Highest grid cell</dt><dd>{terrain.max.toFixed(2)} km</dd></div>
            <div><dt>Summit cell location</dt><dd>{terrain.latitude.toFixed(2)}° N · {terrain.longitude.toFixed(2)}° E</dd></div>
            <div><dt>Terrain view</dt><dd>{width.toFixed(0)} × {depth.toFixed(0)} km</dd></div>
          </dl>
          <div className="comparison-switches" role="group" aria-label="Olympus terrain display">
            <button type="button" className="subtle-button" aria-pressed={exaggerated} onClick={() => setExaggerated(!exaggerated)}>5× vertical relief</button>
            <button type="button" className="subtle-button" aria-pressed={!sceneLight} onClick={() => setSceneLight(false)}>Relief lighting</button>
            <button type="button" className="subtle-button" aria-pressed={sceneLight} onClick={() => setSceneLight(true)}>Sun at scene time</button>
          </div>
          {sceneLight && <div className="lunar-sun-time olympus-sun-time">
            <label className="field-label">Sunlight · {new Date(stamp).toISOString().slice(0, 16).replace('T', ' ')} UTC
              <input aria-label="Mars sunlight time" type="range" min={initial - 24 * hour} max={initial + 24 * hour} step={15 * 60_000} value={stamp} onChange={(event) => setStamp(Number(event.target.value))} />
            </label>
            <span className="source-note">Sun altitude {(Math.asin(sun.y) * 180 / Math.PI).toFixed(1)}°</span>
          </div>}
          <div className="comparison-switches" role="group" aria-label="Field guide view">
            <button type="button" className="subtle-button" aria-pressed={!showContours} onClick={() => setShowContours(false)}>3D terrain</button>
            <button type="button" className="subtle-button" aria-pressed={showContours} onClick={() => setShowContours(true)}>Contours</button>
          </div>
          <div className="terrain-and-profile">
            {!showContours && <div className="lunar-atlas-scene olympus-terrain">
            <TerrainCanvas grid={olympus} heights={heights} profile={profile.points} profileIndex={profileIndex} sun={sun} exaggeration={exaggerated ? 5 : 1}
              sceneScale={scale} palette={palette} summit={terrain.summit} onPick={selectPoint} />
            </div>}
            {showContours && <TerrainFieldGuide site="olympus" timestamp={stamp} heights={heights} from={from} to={to}
              active={profile.points[profileIndex].point} onPick={selectPoint} showContours />}
          <TerrainProfile profile={profile} index={profileIndex} onInspect={setProfileIndex} className="olympus-profile"
            label="Measured Olympus Mons profile between points A and B" reference="Elevations are relative to the Martian reference surface." />
          </div>
          {!showContours && <TerrainFieldGuide site="olympus" timestamp={stamp} heights={heights} from={from} to={to}
            active={profile.points[profileIndex].point} onPick={selectPoint} showContours={false} />}
          <div className="comparison-switches" role="group" aria-label="Elevation profile controls">
            <button type="button" className="subtle-button" onClick={() => setTransect(olympusCaldera)}>Cross the caldera</button>
            <button type="button" className="subtle-button" onClick={() => setTransect(terrain.summit.point)}>Cross the summit</button>
            <button type="button" className="subtle-button" aria-pressed={pickEnd === 'inspect'} onClick={() => setPickEnd('inspect')}>Inspect profile</button>
            <button type="button" className="subtle-button" aria-pressed={pickEnd === 'a'} onClick={() => setPickEnd('a')}>Place A</button>
            <button type="button" className="subtle-button" aria-pressed={pickEnd === 'b'} onClick={() => setPickEnd('b')}>Place B</button>
          </div>
          <details className="tool-disclosure">
            <summary>Adjust profile endpoints</summary>
            <TerrainProfileInputs from={from} to={to} setFrom={setFrom} setTo={setTo} />
          </details>
          <p className="source-note">Drag to orbit. Select the surface to inspect the nearest point along the transect, or choose Place A or B to move an endpoint. The pale diamond marks the highest grid cell. MOLA elevations use the areoid, Mars’s gravity reference surface. Profile measurements use actual elevations and approximate surface distances.</p>
        </>
      ) : <p className="notice-card" role="status">Loading MOLA terrain…</p>}
      <div className="stellar-sources">
        <a className="source-note" href="https://pds-geosciences.wustl.edu/missions/mgs/megdr.html" target="_blank" rel="noreferrer">NASA Planetary Data System · MOLA MEGDR ↗</a>
        <a className="source-note" href="https://pubs.usgs.gov/sim/3470/" target="_blank" rel="noreferrer">USGS Olympus Mons caldera map ↗</a>
      </div>
      <ShareExperience timestamp={stamp} focus="mars" />
    </section>
  );
};
