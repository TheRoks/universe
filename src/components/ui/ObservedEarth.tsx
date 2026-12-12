import { ShareExperience } from './ShareExperience';
import { useEffect, useState } from 'react';
import { SRGBColorSpace, TextureLoader } from 'three';
import type { Texture } from 'three';
import { ObservedEarthGlobe } from '../3d/ObservedEarthGlobe';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { cloudDomainUrl, cloudFrameUrl, latestCloudFrames, nasaObservedEarthSource } from '../../utils/observedEarth';

type Frame = { timestamp: number; texture: Texture };
type Observations = { frames: Frame[]; loading: boolean; message?: string };

const formatUtc = (time: number) => new Date(time).toISOString().slice(0, 19).replace('T', ' ') + ' UTC';

export const ObservedEarth = () => {
  const currentTime = useCurrentTime();
  const { setFocusedBody, setViewMode } = useTime();
  const [revision, setRevision] = useState(0);
  const [observations, setObservations] = useState<Observations>({ frames: [], loading: true });
  const [active, setActive] = useState(0);
  const [opacity, setOpacity] = useState(0.9);
  const [playing, setPlaying] = useState(false);
  const frame = observations.frames[active];

  useEffect(() => {
    const controller = new AbortController();
    const textures: Texture[] = [];
    const load = async () => {
      const now = Date.now();
      const domains = await fetch(cloudDomainUrl(now), { signal: controller.signal, cache: 'no-store' });
      if (!domains.ok) throw new Error('Data unavailable');
      const payload = new DOMParser().parseFromString(await domains.text(), 'application/xml');
      const stamps = latestCloudFrames(Array.from(payload.getElementsByTagName('Domain'), (item) => item.textContent ?? ''), now);
      const loader = new TextureLoader();
      const found = await Promise.all(stamps.map(async (timestamp): Promise<Frame | null> => {
        try {
          const texture = await loader.loadAsync(cloudFrameUrl(timestamp));
          if (controller.signal.aborted) {
            texture.dispose();
            return null;
          }
          texture.colorSpace = SRGBColorSpace;
          textures.push(texture);
          return { timestamp, texture };
        } catch {
          return null;
        }
      }));
      if (controller.signal.aborted) return;
      const frames = found.filter((item): item is Frame => item !== null);
      setActive(Math.max(0, frames.length - 1));
      setObservations({ frames, loading: false, message: frames.length ? undefined : 'No recent observation frames were available.' });
    };
    void load().catch(() => {
      if (!controller.signal.aborted) setObservations({ frames: [], loading: false, message: 'NASA GIBS could not be reached. Refresh to try again.' });
    });
    return () => {
      controller.abort();
      textures.forEach((texture) => texture.dispose());
    };
  }, [revision]);

  useEffect(() => {
    if (!playing || observations.frames.length < 2) return;
    const interval = window.setInterval(() => setActive((index) => (index + 1) % observations.frames.length), 760);
    return () => window.clearInterval(interval);
  }, [observations.frames.length, playing]);

  return (
    <section className="eclipse-replay earth-observations" aria-labelledby="observed-earth-title">
      <header className="replay-header">
        <div><p className="eyebrow">GOES-East · ABI band 13</p><h1 id="observed-earth-title">Observed Earth</h1></div>
        <button type="button" className="subtle-button" onClick={() => { setFocusedBody('earth'); setViewMode('solar-system'); }}>Return to Earth</button>
      </header>
      <div className="observed-earth-times">
        <div><span className="eyebrow">Satellite observation</span>{frame ? <time dateTime={new Date(frame.timestamp).toISOString()}>{formatUtc(frame.timestamp)}</time> : <strong>—</strong>}</div>
        <div><span className="eyebrow">Scene clock</span>{currentTime && <time dateTime={currentTime.toISOString()}>{formatUtc(currentTime.getTime())}</time>}</div>
      </div>
      <div className="observed-earth-globe"><ObservedEarthGlobe observation={frame?.texture} opacity={opacity} /></div>
      {observations.loading && <p className="source-note" role="status">Loading recent satellite frames…</p>}
      {observations.message && <p className="notice-card" role="status">{observations.message}</p>}
      <div className="observed-earth-controls">
        <button type="button" className="subtle-button" disabled={observations.frames.length < 2} onClick={() => setPlaying(!playing)}>{playing ? 'Pause observations' : 'Play observations'}</button>
        <label className="field-label">Observation frame
          <input type="range" min="0" max={Math.max(1, observations.frames.length - 1)} value={active} disabled={observations.frames.length < 2}
            aria-valuetext={frame ? formatUtc(frame.timestamp) : undefined} onChange={(event) => {
              setActive(Number(event.target.value)); setPlaying(false);
            }} />
        </label>
        <label className="field-label">Layer opacity
          <input type="range" min="0" max="1" step="0.05" value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} />
        </label>
        <button type="button" className="subtle-button" disabled={observations.loading} onClick={() => {
          setPlaying(false);
          setObservations({ frames: [], loading: true });
          setRevision((value) => value + 1);
        }}>Refresh observations</button>
      </div>
      <p className="source-note">Infrared imagery shows temperature patterns from clouds and the surface. The satellite covers the Americas and adjacent oceans. The base globe is visible outside coverage.</p>
      <a className="source-note" href={nasaObservedEarthSource} target="_blank" rel="noreferrer">NASA Global Imagery Browse Services ↗</a>
      <ShareExperience />
    </section>
  );
};
