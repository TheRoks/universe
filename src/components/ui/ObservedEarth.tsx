import { ShareExperience } from './ShareExperience';
import { useEffect, useState } from 'react';
import { SRGBColorSpace, TextureLoader } from 'three';
import type { Texture } from 'three';
import { ObservedEarthGlobe } from '../3d/ObservedEarthGlobe';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { cloudDomainUrl, cloudFrameUrl, latestCloudFrames, satelliteFeeds, satelliteSource, type SatelliteFeed } from '../../utils/observedEarth';
import { infraredGradient } from '../../data/infraredPalette';

type Frame = { timestamp: number; texture: Texture };
type Observations = { frames: Frame[]; loading: boolean; message?: string };

const formatUtc = (time: number) => new Date(time).toISOString().slice(0, 19).replace('T', ' ') + ' UTC';

export const ObservedEarth = () => {
  const currentTime = useCurrentTime();
  const { setFocusedBody, setViewMode, viewOptions } = useTime();
  const shared = viewOptions?.view === 'observed-earth' ? viewOptions : undefined;
  const [feed, setFeed] = useState<SatelliteFeed>(() => satelliteFeeds.find(({ id }) => id === shared?.satellite) ?? satelliteFeeds[0]);
  const [revision, setRevision] = useState(0);
  const [observations, setObservations] = useState<Observations>({ frames: [], loading: true });
  const [active, setActive] = useState(0);
  const [opacity, setOpacity] = useState(shared?.opacity ?? 0.9);
  const [playing, setPlaying] = useState(false);
  const frame = observations.frames[active];

  useEffect(() => {
    const controller = new AbortController();
    const textures: Texture[] = [];
    const load = async () => {
      const now = Date.now();
      const domains = await fetch(cloudDomainUrl(now, feed), { signal: controller.signal, cache: 'no-store' });
      if (!domains.ok) throw new Error('Data unavailable');
      const payload = new DOMParser().parseFromString(await domains.text(), 'application/xml');
      const stamps = latestCloudFrames(Array.from(payload.getElementsByTagName('Domain'), (item) => item.textContent ?? ''), now, 12).reverse();
      const loader = new TextureLoader();
      const thumbnail = document.createElement('canvas');
      thumbnail.width = 32;
      thumbnail.height = 16;
      const thumbnailContext = thumbnail.getContext('2d', { willReadFrequently: true });
      const loadFrame = async (timestamp: number): Promise<Frame | null> => {
        let localUrl: string | undefined;
        let texture: Texture | undefined;
        try {
          const image = await fetch(cloudFrameUrl(timestamp, feed), { signal: controller.signal });
          if (!image.ok) return null;
          localUrl = URL.createObjectURL(await image.blob());
          texture = await loader.loadAsync(localUrl);
          if (controller.signal.aborted) {
            texture.dispose();
            return null;
          }
          const decoded = texture.image;
          if (thumbnailContext && decoded instanceof HTMLImageElement) {
            thumbnailContext.clearRect(0, 0, thumbnail.width, thumbnail.height);
            thumbnailContext.drawImage(decoded, 0, 0, thumbnail.width, thumbnail.height);
            const pixels = thumbnailContext.getImageData(0, 0, thumbnail.width, thumbnail.height).data;
            if (!pixels.some((value, index) => index % 4 === 3 && value > 0)) {
              texture.dispose();
              return null;
            }
          }
          texture.colorSpace = SRGBColorSpace;
          textures.push(texture);
          return { timestamp, texture };
        } catch {
          texture?.dispose();
          return null;
        } finally {
          if (localUrl) URL.revokeObjectURL(localUrl);
        }
      };
      const frames: Frame[] = [];
      const target = 6;
      for (let cursor = 0; cursor < stamps.length && frames.length < target;) {
        const batch = stamps.slice(cursor, cursor + Math.min(4, target - frames.length));
        cursor += batch.length;
        const found = (await Promise.all(batch.map(loadFrame))).filter((item): item is Frame => item !== null);
        if (controller.signal.aborted) return;
        if (frames.length === 0 && found.length) {
          setActive(0);
          setObservations({ frames: [found[0]], loading: true });
        }
        frames.push(...found);
      }
      frames.reverse();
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
  }, [feed, revision]);

  useEffect(() => {
    if (!playing || observations.frames.length < 2) return;
    const interval = window.setInterval(() => setActive((index) => (index + 1) % observations.frames.length), 760);
    return () => window.clearInterval(interval);
  }, [observations.frames.length, playing]);

  const clearFrames = () => {
    setPlaying(false);
    setActive(0);
    setObservations({ frames: [], loading: true });
  };

  const reload = () => {
    clearFrames();
    setRevision((value) => value + 1);
  };

  const selectFeed = (next: SatelliteFeed) => {
    if (next === feed) return;
    clearFrames();
    setFeed(next);
  };

  return (
    <section className="eclipse-replay earth-observations" aria-labelledby="observed-earth-title">
      <header className="replay-header">
        <div><p className="eyebrow">Geostationary infrared · Band 13</p><h1 id="observed-earth-title">Observed Earth</h1></div>
        <button type="button" className="subtle-button" onClick={() => { setFocusedBody('earth'); setViewMode('solar-system'); }}>Return to Earth</button>
      </header>
      <div className="earth-satellites" role="group" aria-label="Satellite">
        {satelliteFeeds.map((option) => (
          <button type="button" className="subtle-button" key={option.id} aria-pressed={option === feed} onClick={() => selectFeed(option)}>
            <strong>{option.name}</strong><span>{option.region}</span>
          </button>
        ))}
      </div>
      <div className="observed-earth-times">
        <div><span className="eyebrow">Satellite observation</span>{frame ? <time dateTime={new Date(frame.timestamp).toISOString()}>{formatUtc(frame.timestamp)}</time> : <strong>—</strong>}</div>
        <div><span className="eyebrow">Scene clock</span>{currentTime && <time dateTime={currentTime.toISOString()}>{formatUtc(currentTime.getTime())}</time>}</div>
      </div>
      <div className="observed-earth-globe"><ObservedEarthGlobe observation={frame?.texture} opacity={opacity} longitude={feed.longitude} /></div>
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
        <button type="button" className="subtle-button" disabled={observations.loading} onClick={reload}>Refresh observations</button>
      </div>
      <figure className="earth-infrared-legend">
        <figcaption>Infrared brightness temperature</figcaption>
        <div className="earth-infrared-gradient" aria-hidden="true" style={{ backgroundImage: infraredGradient }} />
        <div className="earth-infrared-ticks"><span>−92 °C</span><span>−40 °C</span><span>0 °C</span><span>&gt;57 °C</span></div>
      </figure>
      <p className="source-note">{feed.agency} {feed.instrument} band 13 (10.3 µm) senses infrared radiation from clouds and the surface. The base globe is visible outside the satellite footprint. Each feed uses its own observation timestamps.</p>
      <a className="source-note" href={satelliteSource(feed)} target="_blank" rel="noreferrer">Open {feed.name} in NASA Worldview ↗</a>
      <ShareExperience options={{ view: 'observed-earth', satellite: feed.id, opacity }} />
    </section>
  );
};
