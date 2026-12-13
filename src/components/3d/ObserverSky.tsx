import { useEffect, useMemo, useRef, useState } from 'react';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { observerCities } from '../../utils/earthDaylight';
import { TonightPlanner } from '../ui/TonightPlanner';
import { getObserverSkyPositions } from '../../utils/observerSky';

const VIEWBOX_SIZE = 1000;
const CENTER = VIEWBOX_SIZE / 2;
const RADIUS = 390;

const formatLocalTime = (date: Date | null, timeZone: string) => date
  ? new Intl.DateTimeFormat(undefined, { timeZone, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date)
  : 'No crossing in 7 days';

export const ObserverSky = () => {
  const { observerLocation, focusedBody, isLive, isPlaying, advanceTime, setObserverLocation } = useTime();
  const [selectedTarget, setSelectedTarget] = useState<string | null>(focusedBody);
  const currentTime = useCurrentTime();
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying && !isLive) {
      lastFrameRef.current = null;
      return;
    }
    let frame = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        advanceTime(Math.min(0.1, Math.max(0, (now - lastFrameRef.current) / 1000)));
      }
      lastFrameRef.current = now;
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [advanceTime, isLive, isPlaying]);

  const timeBucket = currentTime ? Math.floor(currentTime.getTime() / 1000) : null;
  const observerLatitude = observerLocation?.latitude ?? null;
  const observerLongitude = observerLocation?.longitude ?? null;
  const positions = useMemo(() => timeBucket !== null && observerLatitude !== null && observerLongitude !== null
    ? getObserverSkyPositions(observerLatitude, observerLongitude, new Date(timeBucket * 1000))
    : [], [timeBucket, observerLatitude, observerLongitude]);

  if (!currentTime) return null;
  if (!observerLocation) {
    return (
      <section aria-label="Observer sky view" className="observer-sky observer-sky--empty">
        <section className="observer-empty-card">
          <h1>Set an observer location</h1>
          <p>Choose a city to preview the sky, or open Explore → Observer location to enter your own coordinates.</p>
          <label className="field-label">Preview a city
            <select defaultValue="" onChange={(event) => {
              const city = observerCities.find(({ name }) => name === event.target.value);
              if (city) setObserverLocation(city);
            }}>
              <option value="" disabled>Choose a city</option>
              {observerCities.map(({ name }) => <option key={name}>{name}</option>)}
            </select>
          </label>
        </section>
      </section>
    );
  }
  const visible = positions.filter((position) => position.altitude >= 0);
  const currentTarget = positions.find(({ id }) => id === selectedTarget);
  const formatAngle = (angle: number) => `${angle.toFixed(1)}°`;

  return (
    <section aria-label="Observer sky view" className="observer-sky">
      <div className="observer-planning-layout">
        <div className="observer-horizon-panel">
          <div className="observer-heading">
            <div className="eyebrow">Observer sky · horizontal coordinates</div>
            <div>{observerLocation.name ? `${observerLocation.name} · ` : ''}{observerLocation.latitude.toFixed(3)}°, {observerLocation.longitude.toFixed(3)}° · {observerLocation.timeZone}</div>
          </div>

          <svg viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`} role="img" aria-label="Horizon dome showing visible planets by azimuth and altitude" className="observer-dome">
            <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="rgba(10, 25, 40, 0.7)" stroke="rgba(204, 231, 255, 0.75)" strokeWidth="3" />
            {[30, 60].map((altitude) => <circle key={altitude} cx={CENTER} cy={CENTER} r={RADIUS * (1 - altitude / 90)} fill="none" stroke="rgba(204,231,255,0.23)" strokeDasharray="8 10" strokeWidth="2" />)}
            <line x1={CENTER - RADIUS} y1={CENTER} x2={CENTER + RADIUS} y2={CENTER} stroke="rgba(204,231,255,0.22)" />
            <line x1={CENTER} y1={CENTER - RADIUS} x2={CENTER} y2={CENTER + RADIUS} stroke="rgba(204,231,255,0.22)" />
            {[
              { label: 'N', azimuth: 0 }, { label: 'E', azimuth: 90 }, { label: 'S', azimuth: 180 }, { label: 'W', azimuth: 270 }
            ].map(({ label, azimuth }) => {
              const angle = azimuth * Math.PI / 180;
              const x = CENTER + (RADIUS + 35) * Math.sin(angle);
              const y = CENTER - (RADIUS + 35) * Math.cos(angle);
              return <text key={label} x={x} y={y} fill="#e9f4ff" textAnchor="middle" dominantBaseline="middle" fontSize="28" fontWeight="bold">{label}</text>;
            })}
            {[30, 60].map((altitude) => <text key={altitude} x={CENTER + 8} y={CENTER - RADIUS * (1 - altitude / 90) - 8} fill="#afcce5" fontSize="18">{altitude}°</text>)}
            {visible.map((position) => {
              const angle = position.azimuth * Math.PI / 180;
              const radialDistance = RADIUS * (1 - position.altitude / 90);
              const x = CENTER + radialDistance * Math.sin(angle);
              const y = CENTER - radialDistance * Math.cos(angle);
              const color = position.id === 'sun' ? '#ffc957' : position.id === 'moon' ? '#e9efff' : '#82d8ff';
              const isSelected = position.id === selectedTarget;
              return (
                <g opacity={selectedTarget && !isSelected ? 0.48 : 1} key={position.id} aria-label={`${position.name}, altitude ${formatAngle(position.altitude)}, azimuth ${formatAngle(position.azimuth)}`}>
                  {isSelected && <circle cx={x} cy={y} r="20" fill="none" stroke="#92fffc" strokeWidth="2" />}
                  <circle cx={x} cy={y} r="11" fill={color} stroke="white" strokeWidth="2" />
                  <text x={x + 16} y={y - 10} fill="white" fontSize="22" paintOrder="stroke" stroke="#07111f" strokeWidth="5">{position.name}</text>
                </g>
              );
            })}
          </svg>

          {currentTarget && <p className="observer-selected">{currentTarget.name} · altitude {formatAngle(currentTarget.altitude)} · azimuth {formatAngle(currentTarget.azimuth)}</p>}
        </div>
        <TonightPlanner key={`${observerLocation.latitude}:${observerLocation.longitude}:${observerLocation.timeZone}`}
          date={currentTime} location={observerLocation} selected={selectedTarget} onSelect={setSelectedTarget} />
        <details className="observer-coordinate-card" aria-label="Current sky coordinates">
          <summary className="field-label">All sky coordinates</summary>
            <div className="observer-coordinate-heading">
              <span>{currentTime.toLocaleString(undefined, { timeZone: observerLocation.timeZone, dateStyle: 'medium', timeStyle: 'medium' })}</span>
              <span>{visible.length} object{visible.length === 1 ? '' : 's'} above the apparent horizon</span>
            </div>
            {positions.length === 0 ? <div role="status">No coordinates are available for this date.</div> : (
              <div className="observer-coordinate-grid">
                {positions.map((position) => (
                  <div className={position.altitude >= 0 ? 'is-above-horizon' : 'is-below-horizon'} key={position.id}>
                    <strong>{position.name}</strong>: alt {formatAngle(position.altitude)}, az {formatAngle(position.azimuth)} · rise {formatLocalTime(position.nextRise, observerLocation.timeZone)} · set {formatLocalTime(position.nextSet, observerLocation.timeZone)}
                  </div>
                ))}
              </div>
            )}
            <div className="observer-footnote">Horizon positions include standard atmospheric refraction. Rise/set values are calculated for this observer and shown in the selected time zone.</div>
        </details>
      </div>
    </section>
  );
};
