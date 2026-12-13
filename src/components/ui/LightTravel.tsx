import { useEffect, useMemo, useState } from 'react';
import { useTime } from '../../hooks/useTime';
import { createShareableSceneUrl } from '../../utils/sceneUrl';
import { SaveSceneButton } from './SaveSceneButton';
import { SignalPath } from '../3d/SignalPath';
import { getLightTravel, lightTargets, voyagerEncounter, type LightTarget, type SignalAnchor } from '../../utils/lightTravel';

const formatDuration = (milliseconds: number) => {
  const seconds = Math.round(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  return `${hours ? hours + 'h ' : ''}${Math.floor(seconds / 60) % 60}m ${seconds % 60}s`;
};
const formatUtc = (time: number) => new Date(time).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

export const LightTravel = () => {
  const { lightTarget, lightAnchor, setLightTarget, timeRef, setViewMode, setSimulationTime, setIsPlaying, setFocusedBody, setShowMissionTrajectories } = useTime();
  const [time, setTime] = useState(() => timeRef.current.getTime());
  const [anchor, setAnchor] = useState<SignalAnchor>(lightAnchor);
  const [sharedLink, setSharedLink] = useState('');
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(true);
  const signal = useMemo(() => getLightTravel(lightTarget, time, anchor), [lightTarget, time, anchor]);
  const targetName = lightTargets.find(({ id }) => id === lightTarget)?.name ?? lightTarget;

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let started: number | null = null;
    const tick = (now: number) => {
      started ??= now;
      const next = Math.min(1, (now - started) / 4200);
      setProgress(next);
      if (next === 1) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const sceneLink = () => createShareableSceneUrl({
    isLive: false, date: new Date(time), speed: 1, isPlaying: false, focusedBody: lightTarget,
    isTrueScale: false, showLabels: true, showConstellations: false, showMissionTrajectories: lightTarget === 'voyager2',
    viewMode: 'light-travel', lightTarget, lightAnchor: anchor,
  }, window.location.href);

  const share = () => {
    const url = sceneLink();
    setSharedLink(url);
    void navigator.clipboard?.writeText(url).catch(() => undefined);
  };

  const openOrbit = (timeToOpen: number) => {
    setIsPlaying(false);
    setSimulationTime(new Date(timeToOpen));
    setFocusedBody(lightTarget);
    if (lightTarget === 'voyager2') setShowMissionTrajectories(true);
    setViewMode('solar-system');
  };

  return (
    <section className="eclipse-replay light-travel" aria-labelledby="light-travel-title">
      <header className="replay-header">
        <h1 id="light-travel-title">Light travel</h1>
        <button type="button" className="subtle-button" onClick={() => setViewMode('solar-system')}>Return to Orbit</button>
      </header>
      <div className="light-controls">
        <label className="field-label">Signal source
          <select value={lightTarget} onChange={(event) => {
            const target = event.target.value as LightTarget;
            setLightTarget(target);
            setSharedLink('');
            if (target === 'voyager2') setTime(voyagerEncounter);
            setPlaying(false);
            setProgress(0);
          }}>
            {lightTargets.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="field-label">Anchor event
          <select value={anchor} onChange={(event) => {
            const next = event.target.value as SignalAnchor;
            if (signal) setTime(next === 'emission' ? signal.emittedAt : signal.receivedAt);
            setAnchor(next);
            setSharedLink('');
          }}>
            <option value="emission">Departure from source</option>
            <option value="reception">Arrival at Earth</option>
          </select>
        </label>
        <label className="field-label">Anchor time · UTC
          <input type="datetime-local" value={new Date(time).toISOString().slice(0, 19)} step="1" min="0001-01-01T00:00:00" max="9999-12-31T23:59:59" onChange={(event) => {
            const instant = Date.parse(event.target.value + 'Z');
            if (Number.isFinite(instant)) {
              setTime(instant);
              setSharedLink('');
              setPlaying(false);
              setProgress(0);
            }
          }} />
        </label>
      </div>
      {signal ? (
        <>
          <div className="light-hero">
            <div className="light-readouts">
              <div><span className="eyebrow">{targetName} departure</span><time dateTime={new Date(signal.emittedAt).toISOString()}>{formatUtc(signal.emittedAt)}</time></div>
              <div><span className="eyebrow">Earth reception</span><time dateTime={new Date(signal.receivedAt).toISOString()}>{formatUtc(signal.receivedAt)}</time></div>
            </div>
            <div className="light-diagram"><SignalPath target={lightTarget} progress={progress} /></div>
            <div className="light-readouts">
              <div><span className="eyebrow">One way</span><strong>{formatDuration(signal.oneWayMs)}</strong></div>
              {signal.roundTripMs !== null && <div><span className="eyebrow">Round trip via source</span><strong>{formatDuration(signal.roundTripMs)}</strong></div>}
            </div>
            <div className="light-playback">
              <button type="button" className="subtle-button" disabled={playing} onClick={() => {
                if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setProgress(1);
                else { setProgress(0); setPlaying(true); }
              }}>Follow the signal</button>
              <input aria-label="Signal progress" aria-valuetext={`${Math.round(progress * 100)} percent travelled`} type="range"
                min="0" max="1" step="0.001" value={progress} onChange={(event) => { setPlaying(false); setProgress(Number(event.target.value)); }} />
              <time dateTime={new Date(signal.emittedAt + progress * signal.oneWayMs).toISOString()}>{formatUtc(signal.emittedAt + progress * signal.oneWayMs)}</time>
            </div>
          </div>
          <div className="light-perspectives">
            <div role="group" className="comparison-switches" aria-label="Source position">
              <button type="button" className="subtle-button" aria-pressed={seen} onClick={() => setSeen(true)}>When light left</button>
              <button type="button" className="subtle-button" aria-pressed={!seen} onClick={() => setSeen(false)}>At Earth reception</button>
              <button type="button" className="subtle-button" onClick={share}>Share this instant</button>
              <SaveSceneButton link={sceneLink} />
              <button type="button" className="subtle-button" onClick={() => openOrbit(seen ? signal.emittedAt : signal.receivedAt)}>Inspect position in Orbit</button>
            </div>
            {sharedLink && <input className="light-share" aria-label="Shareable light travel link" type="url" readOnly value={sharedLink} onFocus={(event) => event.target.select()} />}
            <p className="source-note">Selected source time {formatUtc(seen ? signal.emittedAt : signal.receivedAt)}. {signal.displacementKm !== null && `${targetName} moved about ${Math.round(signal.displacementKm).toLocaleString()} km in the model frame while the signal travelled.`}</p>
          </div>
          <p className="source-note">Diagram distances and body sizes are schematic. The modeled path is {signal.distanceAu.toFixed(5)} AU to Earth’s center. Round trip assumes an immediate return signal. The animation compresses travel time.</p>
        </>
      ) : <p className="notice-card" role="status">No signal solution for these dates. Choose a time within the source’s trajectory coverage.</p>}
      <a className="source-note" href="https://ssd.jpl.nasa.gov/horizons/manual.html" target="_blank" rel="noreferrer">JPL Horizons light-time reference ↗</a>
    </section>
  );
};
