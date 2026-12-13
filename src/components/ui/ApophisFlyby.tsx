import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ApophisCanvas } from '../3d/ApophisCanvas';
import { apophisStart } from '../../data/apophisVectors';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { apophisClosest, apophisEnd, apophisState, apophisStraightLine, apophisTrack, earthMeanRadiusKm } from '../../utils/apophis';
import { ShareExperience } from './ShareExperience';

const ApophisObserver = lazy(() => import('./ApophisObserver').then((module) => ({ default: module.ApophisObserver })));

const hour = 3_600_000;
const closeStart = apophisClosest - 2 * hour;
const closeEnd = apophisClosest + 2 * hour;
const distanceFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
const formatUtc = (time: number) => new Date(time).toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
const clockUtc = (time: number) => new Date(time).toISOString().slice(11, 16);

const AltitudeChart = ({ start, end, timestamp, altitude }: { start: number; end: number; timestamp: number; altitude: number }) => {
  const scale = useMemo(() => {
    const samples = apophisTrack(start, end, 100);
    const peak = Math.max(...samples.map(({ distance }) => distance - earthMeanRadiusKm));
    const max = Math.ceil(peak / 10_000) * 10_000;
    const x = (time: number) => 87 + 355 * (time - start) / (end - start);
    const y = (height: number) => 118 - 104 * height / max;
    const points = samples.map(({ time, distance }) => `${x(time)},${y(distance - earthMeanRadiusKm)}`).join(' ');
    return { x, y, points, max };
  }, [start, end]);
  return (
    <figure className="apophis-chart">
      <figcaption>Altitude above mean Earth radius</figcaption>
      <svg viewBox="0 0 460 144" role="img" aria-label="Altitude through the flyby with the selected time marked">
        {[0, scale.max / 2, scale.max].map((height) => (
          <g key={height}>
            <line x1="87" x2="442" y1={scale.y(height)} y2={scale.y(height)} stroke="#31546c" />
            <text x="80" y={scale.y(height) + 4} textAnchor="end" fill="#a7bed2" fontSize="12">{distanceFormat.format(height)} km</text>
          </g>
        ))}
        <text x="87" y="138" fill="#a7bed2" fontSize="12">{clockUtc(start)} UTC</text>
        <text x="442" y="138" textAnchor="end" fill="#a7bed2" fontSize="12">{clockUtc(end)} UTC</text>
        <polyline points={scale.points} fill="none" stroke="#88cede" strokeWidth="2" />
        <line x1={scale.x(timestamp)} x2={scale.x(timestamp)} y1="12" y2="118" stroke="#b09aeb" strokeDasharray="4 4" />
        <circle cx={scale.x(timestamp)} cy={scale.y(altitude)} r="4" fill="#fff1d2" />
      </svg>
    </figure>
  );
};

export const ApophisFlyby = () => {
  const date = useCurrentTime();
  return date ? <FlybyAt initialTime={date.getTime()} /> : null;
};

const FlybyAt = ({ initialTime }: { initialTime: number }) => {
  const { setFocusedBody, setSimulationTime, setIsPlaying, setViewMode } = useTime();
  const [stamp, setStamp] = useState(initialTime >= apophisStart && initialTime <= apophisEnd ? initialTime : apophisClosest);
  const [wide, setWide] = useState(initialTime >= apophisStart && initialTime <= apophisEnd && (initialTime < closeStart || initialTime > closeEnd));
  const [showObserver, setShowObserver] = useState(false);
  const [showStraight, setShowStraight] = useState(false);
  const [playFrom, setPlayFrom] = useState<number | null>(null);
  const start = wide ? apophisStart : closeStart;
  const end = wide ? apophisEnd : closeEnd;
  const state = apophisState(stamp);
  const altitude = state.distance - earthMeanRadiusKm;
  const straight = showStraight ? apophisStraightLine(stamp) : null;
  const separation = straight && Math.hypot(straight[0] - state.position[0], straight[1] - state.position[1], straight[2] - state.position[2]);

  useEffect(() => {
    if (playFrom === null) return;
    let began: number | undefined;
    let frame: number;
    const tick = (now: number) => {
      began ??= now;
      const next = Math.min(end, playFrom + (now - began) * (wide ? 4500 : 900));
      setStamp(Math.round(next));
      if (next === end) setPlayFrom(null);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [end, playFrom, wide]);

  const seek = (time: number) => {
    setPlayFrom(null);
    setStamp(time);
  };

  const selectRange = (full: boolean) => {
    setWide(full);
    seek(full || (stamp >= closeStart && stamp <= closeEnd) ? stamp : apophisClosest);
  };

  const openOrbit = () => {
    setIsPlaying(false);
    setSimulationTime(new Date(stamp));
    setFocusedBody('earth');
    setViewMode('solar-system');
  };

  return (
    <section className="eclipse-replay apophis-replay" aria-labelledby="apophis-title">
      <header className="replay-header">
        <div><p className="eyebrow">13 April 2029 · Earth flyby</p><h1 id="apophis-title">Apophis close approach</h1></div>
        <div className="comparison-switches">
          <button type="button" className="subtle-button" aria-pressed={showObserver} onClick={() => setShowObserver(!showObserver)}>Local visibility</button>
          <button type="button" className="subtle-button" onClick={openOrbit}>Open Earth in Orbit</button>
        </div>
      </header>
      <dl className="apophis-metrics">
        <div><dt>Selected instant</dt><dd><time dateTime={new Date(stamp).toISOString()}>{formatUtc(stamp)}</time></dd></div>
        <div><dt>Above Earth’s mean radius</dt><dd>{distanceFormat.format(altitude)} km</dd></div>
        <div><dt>Speed relative to Earth</dt><dd>{state.speed.toFixed(2)} km/s</dd></div>
      </dl>
      {showObserver ? <Suspense fallback={<p role="status">Loading local visibility…</p>}>
        <ApophisObserver timestamp={stamp} onSeek={(time) => {
          if (time < start || time > end) setWide(true);
          seek(time);
        }} />
      </Suspense> : <div className="apophis-layout">
        <div className="apophis-visual">
          <div className="apophis-canvas"><ApophisCanvas timestamp={stamp} start={start} end={end} wide={wide} showStraight={showStraight} /></div>
          <div className="apophis-legend" aria-label="Trajectory colors">
            <span className="apophis-incoming">Approach</span><span className="apophis-outgoing">Departure</span><span className="apophis-geostationary">Geostationary radius</span>
            {showStraight && <span className="apophis-straight">Straight-line continuation</span>}
          </div>
        </div>
        <div className="apophis-sidebar">
          <AltitudeChart start={start} end={end} timestamp={stamp} altitude={altitude} />
          <div className="comparison-switches" role="group" aria-label="Flyby time range">
            <button type="button" className="subtle-button" aria-pressed={!wide} onClick={() => selectRange(false)}>Closest 4 hours</button>
            <button type="button" className="subtle-button" aria-pressed={wide} onClick={() => selectRange(true)}>Full 20 hours</button>
          </div>
          <label className="apophis-comparison">
            <input type="checkbox" checked={showStraight} onChange={(event) => setShowStraight(event.target.checked)} />
            Compare a straight-line path
          </label>
          {separation !== null && <p className="source-note">The paths are {distanceFormat.format(separation)} km apart at this instant.</p>}
        </div>
      </div>}
      <div className="apophis-playback">
        <button type="button" className="subtle-button" onClick={() => setPlayFrom(playFrom === null ? (stamp >= end || stamp === apophisClosest ? start : stamp) : null)}>{playFrom === null ? 'Play flyby' : 'Pause flyby'}</button>
        <label className="field-label">Flyby time
          <input type="range" min={start} max={end} step={1000} value={stamp} aria-valuetext={formatUtc(stamp)} onChange={(event) => seek(Number(event.target.value))} />
        </label>
        <button type="button" className="subtle-button" onClick={() => seek(apophisClosest)}>Jump to closest approach</button>
      </div>
      <p className="source-note">NASA predicts a safe flyby. The path uses JPL Horizons’ orbit solution 220. The ring marks the nominal geostationary orbit in Earth’s equatorial plane. The asteroid marker is enlarged. The straight-line overlay carries forward the position and velocity at the start of the sample window.</p>
      <div className="stellar-sources">
        <a className="source-note" href="https://ssd.jpl.nasa.gov/horizons/" target="_blank" rel="noreferrer">JPL Horizons ↗</a>
        <a className="source-note" href="https://science.nasa.gov/solar-system/asteroids/apophis/" target="_blank" rel="noreferrer">NASA Apophis facts ↗</a>
      </div>
      <ShareExperience timestamp={stamp} />
    </section>
  );
};
