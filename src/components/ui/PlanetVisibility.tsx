import { memo, useEffect, useMemo, useState } from 'react';
import { useCurrentTime, useTime, type ObserverLocation as Location } from '../../hooks/useTime';
import { observerCities } from '../../utils/earthDaylight';
import { darknessThresholds, visibilityTargets, type VisibilityBand, type VisibilityNight, type VisibilityRequest, type VisibilityResult } from '../../utils/planetVisibility';
import { compassDirection, getObservingNight } from '../../utils/tonight';
import { ObserverLocation } from './ObserverLocation';
import { ShareExperience } from './ShareExperience';

const timeAxis = [
  { label: 'Noon', row: 1 }, { label: '18:00', row: 7 }, { label: '00:00', row: 13 }, { label: '06:00', row: 19 },
];

const bands: Record<VisibilityBand, { color: string; label: string }> = {
  light: { color: '#253144', label: 'Sun too high' },
  low: { color: '#12243c', label: 'Below 10°' },
  visible: { color: '#3e7696', label: '10–34°' },
  high: { color: '#80c8d6', label: '35–59°' },
  highest: { color: '#f2d394', label: '60° and higher' },
};

const months = Array.from({ length: 12 }, (_, month) => new Intl.DateTimeFormat(undefined, { month: 'short', timeZone: 'UTC' }).format(Date.UTC(2026, month, 1)));

const VisibilityMap = memo(({ nights, selected, target, onPick }: {
  nights: VisibilityNight[];
  selected: number;
  target: string;
  onPick: (index: number) => void;
}) => (
  <figure className="visibility-map">
    <figcaption className="sr-only">Weekly nighttime altitude of {target} by local hour</figcaption>
    <div className="visibility-months" aria-hidden="true">
      {months.map((label, month) => {
        const first = nights.findIndex((night) => night.month === month);
        return <span key={month} style={{ left: 100 * first / nights.length + '%' }}>{label}</span>;
      })}
    </div>
    <div className="visibility-plot">
      <div className="visibility-hours" aria-hidden="true">
        {timeAxis.map(({ label, row }) => <span key={label} style={{ gridRow: row }}>{label}</span>)}
      </div>
      <svg viewBox={`0 0 ${nights.length} 24`} preserveAspectRatio="none" role="img" aria-label={`${target} altitude across the year`}>
        {nights.map(({ noon, hours }, column) => (
          <g key={noon}>
            {hours.map((band, row) => band && (
              <rect key={row} x={column + 0.06} y={row + 0.08} width="0.88" height="0.84" fill={bands[band].color} />
            ))}
            <rect x={column} y="0" width="1" height="24" fill="transparent" onClick={() => onPick(column)} className="visibility-week-hit" />
          </g>
        ))}
        <rect x={selected + 0.04} y="0.04" width="0.92" height="23.92" fill="none" stroke="#f7e3ba" strokeWidth="1.5" vectorEffect="non-scaling-stroke" pointerEvents="none" />
      </svg>
    </div>
    <ul className="visibility-legend" aria-label="Altitude colors">
      {Object.values(bands).map(({ label, color }) => <li key={label}><span aria-hidden="true" style={{ backgroundColor: color }} />{label}</li>)}
    </ul>
  </figure>
));

const CalendarAt = ({ location, date }: { location: Location; date: Date }) => {
  const { focusedBody, setFocusedBody, setIsPlaying, setSimulationTime, setViewMode } = useTime();
  const yearFormat = useMemo(() => new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: location.timeZone }), [location.timeZone]);
  const dateFormat = useMemo(() => new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'long', timeZone: location.timeZone }), [location.timeZone]);
  const hourFormat = useMemo(() => new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: location.timeZone }), [location.timeZone]);
  const [sceneDate] = useState(date);
  const observingNight = useMemo(() => getObservingNight(sceneDate, location.timeZone), [sceneDate, location.timeZone]);
  const sceneYear = Number(yearFormat.format(observingNight));
  const [year, setYear] = useState(sceneYear);
  const [targetId, setTargetId] = useState(() => visibilityTargets.find(({ id }) => id === focusedBody)?.id ?? 'saturn');
  const [darkness, setDarkness] = useState<VisibilityRequest['darkness']>('civil');
  const [picked, setPicked] = useState<number | null>(null);
  const [response, setResponse] = useState<{ request: VisibilityRequest; result: VisibilityResult | null } | null>(null);
  const target = visibilityTargets.find(({ id }) => id === targetId) ?? visibilityTargets[0];
  const request = useMemo(() => ({ location, year, darkness, target: target.body }), [location, year, darkness, target.body]);
  const result = response?.request === request ? response.result : undefined;

  useEffect(() => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('../../workers/planetVisibility.ts', import.meta.url), { type: 'module' });
    } catch {
      const timeout = window.setTimeout(() => setResponse({ request, result: null }));
      return () => window.clearTimeout(timeout);
    }
    worker.onmessage = ({ data }: MessageEvent<VisibilityResult>) => setResponse({ request, result: data });
    worker.onerror = () => setResponse({ request, result: null });
    worker.postMessage(request);
    return () => worker.terminate();
  }, [request]);

  const openSky = (timestamp: number) => {
    setFocusedBody(target.id);
    setIsPlaying(false);
    setSimulationTime(new Date(timestamp));
    setViewMode('observer-sky');
  };

  const defaultIndex = result?.nights.reduce((index, night, candidate) => night.noon <= observingNight ? candidate : index, 0) ?? 0;
  const selected = picked ?? (year === sceneYear ? defaultIndex : Math.max(0, result?.bestIndex ?? 0));
  const night = result?.nights[selected];
  const yearButtons = (offset: number) => { setYear(year + offset); setPicked(null); };

  return (
    <>
      <div className="visibility-controls">
        <fieldset>
          <legend>Calendar year</legend>
          <button type="button" className="subtle-button" aria-label="Previous year" onClick={() => yearButtons(-1)}>‹</button>
          <strong aria-live="polite">{year}</strong>
          <button type="button" className="subtle-button" aria-label="Next year" onClick={() => yearButtons(1)}>›</button>
        </fieldset>
        <label className="field-label">Planet
          <select value={targetId} onChange={(event) => setTargetId(event.target.value)}>{visibilityTargets.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select>
        </label>
        <label className="field-label">Darkness
          <select value={darkness} onChange={(event) => setDarkness(event.target.value as VisibilityRequest['darkness'])}>
            <option value="civil">Sun below −6°</option>
            <option value="astronomical">Sun below −18°</option>
          </select>
        </label>
      </div>
      {result === undefined && <p className="notice-card" role="status">Calculating local skies…</p>}
      {result === null && <p className="notice-card" role="status">Could not calculate this calendar. Try changing the selected year or location.</p>}
      {result && night && (
        <>
          <VisibilityMap nights={result.nights} selected={selected} target={target.name} onPick={setPicked} />
          <div className="visibility-week-controls">
            <label className="field-label">Sample night
              <input type="range" min="0" max={result.nights.length - 1} value={selected} aria-valuetext={dateFormat.format(night.noon)} onChange={(event) => setPicked(Number(event.target.value))} />
            </label>
            <button type="button" className="subtle-button" disabled={result.bestIndex < 0} onClick={() => setPicked(result.bestIndex)}>Highest night of the year</button>
          </div>
          <section className="visibility-night" aria-label="Selected night">
            <div>
              <h2>{dateFormat.format(night.noon)}</h2>
              {night.best ? (
                <p><strong>{hourFormat.format(night.best.timestamp)}</strong> local · {night.best.altitude.toFixed(0)}° altitude · {compassDirection(night.best.azimuth)} <span className="source-note">· {night.eligibleHours} qualifying hourly samples</span></p>
              ) : night.darkHours > 0
                ? <p>{target.name} stays below 10° in the darker hourly samples.</p>
                : <p>No hourly samples reach a Sun altitude below {darknessThresholds[darkness]}°.</p>}
            </div>
            {night.best && <button type="button" className="subtle-button" onClick={() => openSky(night.best!.timestamp)}>Open this instant in Sky</button>}
          </section>
          <ShareExperience timestamp={night.best?.timestamp ?? night.noon} focus={target.id} />
        </>
      )}
    </>
  );
};

export const PlanetVisibility = () => {
  const { observerLocation, setObserverLocation, setViewMode } = useTime();
  const date = useCurrentTime();
  const preset = observerCities.some(({ name }) => name === observerLocation?.name) ? observerLocation?.name : '';
  return (
    <section className="eclipse-replay planet-visibility" aria-labelledby="visibility-title">
      <header className="replay-header">
        <div><p className="eyebrow">Observer sky · annual planning</p><h1 id="visibility-title">Planet visibility calendar</h1></div>
        <button type="button" className="subtle-button" onClick={() => setViewMode('observer-sky')}>Return to Sky</button>
      </header>
      <div className="visibility-locations">
        <label className="field-label">Preview a city
          <select value={preset ?? ''} onChange={(event) => {
            const city = observerCities.find(({ name }) => name === event.target.value);
            if (city) setObserverLocation(city);
          }}>
            <option value="" disabled>Choose a city</option>
            {observerCities.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <ObserverLocation key={preset} />
      </div>
      {observerLocation && <p className="source-note">Local clock · {observerLocation.timeZone}</p>}
      {date && observerLocation && (
        <CalendarAt location={observerLocation} date={date} />
      )}
      {!observerLocation && <p className="notice-card">Choose a city or enter observer coordinates to calculate the calendar.</p>}
      <p className="source-note">Each column samples one night at weekly intervals. Rows use local clock time from noon through the following morning. Planet altitudes assume a clear, level horizon. Cloud, light pollution and equipment affect what you can see.</p>
      <a className="source-note" href="https://aa.usno.navy.mil/faq/RST_defs" target="_blank" rel="noreferrer">US Naval Observatory twilight definitions ↗</a>
    </section>
  );
};
