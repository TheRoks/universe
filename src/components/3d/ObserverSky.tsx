import { useEffect, useMemo, useRef } from 'react';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { getObserverSkyPositions } from '../../utils/observerSky';

const VIEWBOX_SIZE = 1000;
const CENTER = VIEWBOX_SIZE / 2;
const RADIUS = 390;

const formatLocalTime = (date: Date | null, timeZone: string) => date
  ? new Intl.DateTimeFormat(undefined, { timeZone, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date)
  : 'No crossing in 7 days';

export const ObserverSky = () => {
  const { observerLocation, isPlaying, advanceTime } = useTime();
  const currentTime = useCurrentTime();
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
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
  }, [advanceTime, isPlaying]);

  const timeBucket = currentTime ? Math.floor(currentTime.getTime() / 1000) : null;
  const observerLatitude = observerLocation?.latitude ?? null;
  const observerLongitude = observerLocation?.longitude ?? null;
  const positions = useMemo(() => timeBucket !== null && observerLatitude !== null && observerLongitude !== null
    ? getObserverSkyPositions(observerLatitude, observerLongitude, new Date(timeBucket * 1000))
    : [], [timeBucket, observerLatitude, observerLongitude]);

  if (!currentTime) return null;
  if (!observerLocation) {
    return (
      <main aria-label="Observer sky view" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'white', background: 'radial-gradient(ellipse at 50% 36%, #153250 0%, #07111f 55%, #02050a 100%)', fontFamily: 'Arial, sans-serif' }}>
        <section style={{ maxWidth: '420px', padding: '24px', textAlign: 'center', background: 'rgba(0,0,0,0.65)', borderRadius: '12px' }}>
          <h1>Set an observer location</h1>
          <p>Enter latitude and longitude in “Observer sky and location”, or choose “Use my location”. Coordinates are kept in memory for this session.</p>
        </section>
      </main>
    );
  }
  const visible = positions.filter((position) => position.altitude >= 0);
  const formatAngle = (angle: number) => `${angle.toFixed(1)}°`;

  return (
    <main aria-label="Observer sky view" style={{ position: 'absolute', inset: 0, overflow: 'auto', color: '#eef7ff', background: 'radial-gradient(ellipse at 50% 36%, #153250 0%, #07111f 55%, #02050a 100%)', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', textAlign: 'center', pointerEvents: 'none' }}>
        <div style={{ color: '#b8d5ee', fontSize: '0.82em', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Observer sky · topocentric horizontal coordinates</div>
        <div style={{ marginTop: '4px', fontSize: '0.9em' }}>{observerLocation.latitude.toFixed(3)}°, {observerLocation.longitude.toFixed(3)}° · {observerLocation.timeZone}</div>
      </div>

      <svg viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`} role="img" aria-label="Horizon dome showing visible planets by azimuth and altitude" style={{ position: 'absolute', width: 'min(78vw, 72vh)', height: 'min(78vw, 72vh)', top: '50%', left: '50%', transform: 'translate(-50%, -54%)', overflow: 'visible' }}>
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
          return (
            <g key={position.id} aria-label={`${position.name}, altitude ${formatAngle(position.altitude)}, azimuth ${formatAngle(position.azimuth)}`}>
              <circle cx={x} cy={y} r="11" fill={color} stroke="white" strokeWidth="2" />
              <text x={x + 16} y={y - 10} fill="white" fontSize="22" paintOrder="stroke" stroke="#07111f" strokeWidth="5">{position.name}</text>
            </g>
          );
        })}
      </svg>

      <section aria-label="Current sky coordinates" style={{ position: 'absolute', left: '50%', bottom: 112, transform: 'translateX(-50%)', width: 'min(92vw, 700px)', maxHeight: '28vh', overflow: 'auto', padding: '10px 12px', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '10px', background: 'rgba(1,8,17,0.78)', backdropFilter: 'blur(8px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '7px', color: '#c9dced', fontSize: '0.78em' }}>
          <span>{currentTime.toLocaleString(undefined, { timeZone: observerLocation.timeZone, dateStyle: 'medium', timeStyle: 'medium' })}</span>
          <span>{visible.length} object{visible.length === 1 ? '' : 's'} above the apparent horizon</span>
        </div>
        {positions.length === 0 ? <div role="status">No coordinates are available for this date.</div> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '4px 14px', fontSize: '0.76em' }}>
            {positions.map((position) => (
              <div key={position.id} style={{ color: position.altitude >= 0 ? '#f2f7ff' : '#8191a2' }}>
                <strong>{position.name}</strong>: alt {formatAngle(position.altitude)}, az {formatAngle(position.azimuth)} · rise {formatLocalTime(position.nextRise, observerLocation.timeZone)} · set {formatLocalTime(position.nextSet, observerLocation.timeZone)}
              </div>
            ))}
          </div>
        )}
        <div style={{ marginTop: '7px', color: '#92a7bc', fontSize: '0.88em' }}>Horizon positions include standard atmospheric refraction. Rise/set values are calculated for this observer and shown in the selected time zone.</div>
      </section>
    </main>
  );
};
