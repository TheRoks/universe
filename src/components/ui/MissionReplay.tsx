import { useMemo } from 'react';
import { svgPoint } from '../../utils/svgPoint';
import { getMissionSamples, missionFlybys } from '../../data/missionReplays';
import type { MissionTrajectoryData } from '../../data/missions';
import { useTime } from '../../hooks/useTime';
import { voyagerEncounter } from '../../utils/lightTravel';
import { getFlybyOffset, getFlybyProjection } from '../../utils/flyby';
import { secondsPerLightAu } from '../../utils/astronomyUnits';

const formatUtc = (time: number) => new Date(time).toISOString().slice(11, 19) + ' UTC';
const formatLightTime = (seconds: number) => {
  const rounded = Math.round(seconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor(rounded / 60) % 60;
  return `${hours ? hours + 'h ' : ''}${minutes}m ${rounded % 60}s`;
};

export const MissionReplay = ({ mission, date, earthDistance }: { mission: MissionTrajectoryData; date: Date; earthDistance?: number }) => {
  const { setIsPlaying, setSimulationTime, setShowMissionTrajectories, setLightTarget, setViewMode } = useTime();
  const flyby = missionFlybys[mission.id];
  const flight = getMissionSamples(mission);
  const projection = useMemo(() => flyby
    ? getFlybyProjection(flyby.spacecraft, flyby.target, Date.parse(flyby.closest), flyby.bodyRadiusKm)
    : null, [flyby]);
  const timestamp = date.getTime();
  const inWindow = projection && timestamp >= projection.start && timestamp <= projection.end;
  const offset = inWindow && flyby ? getFlybyOffset(flyby.spacecraft, flyby.target, date) : null;
  const marker = projection && offset ? projection.project(offset) : null;
  const selectInstant = (instant: number) => {
    setIsPlaying(false);
    setSimulationTime(new Date(instant));
    setShowMissionTrajectories(true);
  };

  return (
    <section className="live-measurements mission-replay" aria-labelledby="mission-replay-title">
      <div className="subsection-heading"><h3 id="mission-replay-title">Mission replay</h3></div>
      {flyby && projection ? (
        <>
          <div className="mission-replay-title"><strong>{flyby.title}</strong><time dateTime={flyby.closest}>{flyby.closest.slice(0, 10)}</time></div>
          <p className="source-note">{flyby.description}</p>
          <svg className="flyby-chart" viewBox="0 0 296 125" role="img" aria-label={`${mission.name} trajectory relative to ${flyby.bodyName}`} onClick={(event) => {
            const point = svgPoint(event);
            if (!point) return;
            const index = projection.samples.reduce((nearest, sample, index, samples) => {
              const distance = (x: number, y: number) => (x - point.x) ** 2 + (y - point.y) ** 2;
              return distance(sample.x, sample.y) < distance(samples[nearest].x, samples[nearest].y) ? index : nearest;
            }, 0);
            selectInstant(projection.start + (projection.end - projection.start) * index / (projection.samples.length - 1));
          }}>
            <path d="M 12 58 H 284 M 148 8 V 108" stroke="#283950" strokeDasharray="3 4" />
            <path d={projection.samples.map(({ x, y }, index) => `${index ? 'L' : 'M'} ${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')}
              stroke="#76e3f2" strokeWidth="1.7" fill="none" />
            <circle cx="148" cy="58" r={projection.radius} fill={flyby.color} stroke="#ffffff99" strokeWidth="0.5" />
            {marker && <circle cx={marker.x} cy={marker.y} r="4" fill="#ffe29a" stroke="#101720" />}
            <text x="148" y="118" textAnchor="middle">{flyby.bodyName} · approach plane</text>
          </svg>
          {offset && <div className="metric-row"><span>Distance from {flyby.bodyName} center</span><strong>{Math.round(offset.length()).toLocaleString()} km</strong></div>}
          <div className="metric-row"><span>Recorded closest approach</span><strong>{flyby.reportedDistance}</strong></div>
          <div className="mission-replay-actions">
            <button type="button" className="subtle-button" onClick={() => selectInstant(projection.start)}>Start flyby</button>
            <button type="button" className="subtle-button" onClick={() => selectInstant(Date.parse(flyby.closest))}>Closest approach</button>
          </div>
          <label className="field-label" htmlFor="flyby-time">Flyby time{inWindow ? ` · ${formatUtc(timestamp)}` : ''}</label>
          <input id="flyby-time" aria-label="Flyby time" type="range"
            min={projection.start} max={projection.end} step={60_000}
            value={inWindow ? timestamp : Date.parse(flyby.closest)} onChange={(event) => selectInstant(Number(event.target.value))} />
          <a className="source-note" href={flyby.reference} target="_blank" rel="noreferrer">NASA encounter record ↗</a>
        </>
      ) : <button type="button" className="subtle-button" onClick={() => selectInstant(Date.parse(flight[0].date))}>Start trajectory</button>}
      {earthDistance !== undefined && (
        <div className="metric-row"><span>One-way signal time</span><strong>{formatLightTime(earthDistance * secondsPerLightAu)}</strong></div>
      )}
      {mission.id === 'voyager2' && <button type="button" className="subtle-button" onClick={() => {
        setIsPlaying(false);
        setSimulationTime(new Date(voyagerEncounter));
        setLightTarget('voyager2');
        setViewMode('light-travel');
      }}>Follow Voyager’s signal</button>}
      <p className="source-note">Sample coverage {flight[0].date.slice(0, 10)} to {flight[flight.length - 1].date.slice(0, 10)} UTC. Signal time uses modeled distance from Earth.</p>
    </section>
  );
};
