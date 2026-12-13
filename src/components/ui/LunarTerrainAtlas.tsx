import { ShareExperience } from './ShareExperience';
import { useEffect, useMemo, useState } from 'react';
import { LunarTerrainCanvas } from '../3d/LunarTerrainCanvas';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { lunarProfile, lunarSun, readLunarHeights, tycho, type TerrainPoint } from '../../utils/lunarTerrain';
import { nearestProfileIndex } from '../../utils/terrainGrid';
import { TerrainFieldGuide } from './TerrainFieldGuide';
import { TerrainProfile } from './TerrainProfile';
import { TerrainProfileInputs } from './TerrainProfileInputs';

const day = 86_400_000;

export const LunarTerrainAtlas = () => {
  const date = useCurrentTime();
  return date ? <AtlasAt initialTime={date.getTime()} /> : null;
};

const AtlasAt = ({ initialTime }: { initialTime: number }) => {
  const { setViewMode, setSimulationTime, setFocusedBody, setLunarLandmark, setIsPlaying } = useTime();
  const [heights, setHeights] = useState<Float32Array | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [stamp, setStamp] = useState(initialTime);
  const [anchor, setAnchor] = useState(initialTime);
  const [colored, setColored] = useState(true);
  const [exaggerated, setExaggerated] = useState(true);
  const [from, setFrom] = useState<TerrainPoint>([0.21, 0.51]);
  const [to, setTo] = useState<TerrainPoint>([0.76, 0.51]);
  const [pickEnd, setPickEnd] = useState<'a' | 'b' | 'inspect'>('inspect');
  const [showContours, setShowContours] = useState(false);
  const [profileIndex, setProfileIndex] = useState(48);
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

  const selectPoint = (point: TerrainPoint) => {
    if (pickEnd === 'inspect') {
      if (profile) setProfileIndex(nearestProfileIndex(tycho, profile.points, point));
      return;
    }
    if (pickEnd === 'a') setFrom(point);
    else setTo(point);
    setPickEnd(pickEnd === 'a' ? 'b' : 'a');
  };

  return (
    <section className="eclipse-replay lunar-atlas" aria-labelledby="lunar-atlas-title">
      <header className="replay-header">
        <div><p className="eyebrow">Moon · terrain atlas</p><h1 id="lunar-atlas-title">Tycho crater</h1></div>
        <button type="button" className="subtle-button" onClick={() => {
          setIsPlaying(false);
          setSimulationTime(new Date(stamp));
          setFocusedBody('moon');
          setLunarLandmark('tycho');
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
          <div className="comparison-switches" role="group" aria-label="Field guide view">
            <button type="button" className="subtle-button" aria-pressed={!showContours} onClick={() => setShowContours(false)}>3D terrain</button>
            <button type="button" className="subtle-button" aria-pressed={showContours} onClick={() => setShowContours(true)}>Contours</button>
          </div>
          <div className="terrain-and-profile">
            {!showContours && <div className="lunar-atlas-scene">
            <LunarTerrainCanvas heights={heights} profile={profile.points} profileIndex={profileIndex} sun={sun} exaggeration={exaggerated ? 3 : 1}
              colored={colored} onPick={selectPoint} />
            </div>}
            {showContours && <TerrainFieldGuide site="tycho" timestamp={stamp} heights={heights} from={from} to={to}
              active={profile.points[profileIndex].point} onPick={selectPoint} showContours />}
          <TerrainProfile profile={profile} index={profileIndex} onInspect={setProfileIndex}
            label="Measured elevation profile between points A and B" reference="Elevations are relative to the 1,737.4 km lunar reference radius." />
          </div>
          {!showContours && <TerrainFieldGuide site="tycho" timestamp={stamp} heights={heights} from={from} to={to}
            active={profile.points[profileIndex].point} onPick={selectPoint} showContours={false} />}
          <div className="comparison-switches" role="group" aria-label="Profile point to place on terrain">
            <button type="button" className="subtle-button" aria-pressed={pickEnd === 'inspect'} onClick={() => setPickEnd('inspect')}>Inspect profile</button>
            <button type="button" className="subtle-button" aria-pressed={pickEnd === 'a'} onClick={() => setPickEnd('a')}>Place A</button>
            <button type="button" className="subtle-button" aria-pressed={pickEnd === 'b'} onClick={() => setPickEnd('b')}>Place B</button>
          </div>
          <p className="source-note">Select the terrain to inspect the nearest point along the transect, or choose Place A or B to move an endpoint.</p>
          <TerrainProfileInputs from={from} to={to} setFrom={setFrom} setTo={setTo} />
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
