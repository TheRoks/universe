import { useEffect, useMemo, useRef, useState } from 'react';
import { svgPoint } from '../../utils/svgPoint';
import { useTime, type ObserverLocation } from '../../hooks/useTime';
import { cloudForecastUrl, forecastSource, hourlyCloudCover, readCloudForecast } from '../../utils/cloudForecast';
import { compassDirection, describeMoonInterference, getLocalNoon, getObservingNight, getTonightPlan } from '../../utils/tonight';

const clock = (timestamp: number, timeZone: string) => new Intl.DateTimeFormat(undefined, {
  timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).format(timestamp);

const chartX = (fraction: number) => 26 + fraction * 292;
const chartY = (altitude: number) => 9 + (90 - altitude) / 180 * 116;

export const TonightPlanner = ({ date, location, selected, onSelect }: {
  date: Date;
  location: ObserverLocation;
  selected: string | null;
  onSelect: (id: string) => void;
}) => {
  const { setIsPlaying, setSimulationTime, setViewMode, setFocusedBody } = useTime();
  const [forecast, setForecast] = useState<ReturnType<typeof readCloudForecast> | null>(null);
  const [forecastStatus, setForecastStatus] = useState<'idle' | 'loading' | 'unavailable'>('idle');
  const forecastRequest = useRef<AbortController | null>(null);
  useEffect(() => () => forecastRequest.current?.abort(), []);
  const loadForecast = async () => {
    const request = new AbortController();
    forecastRequest.current?.abort();
    forecastRequest.current = request;
    setForecastStatus('loading');
    try {
      const response = await fetch(cloudForecastUrl(location), { signal: request.signal, referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error('Forecast request failed');
      const values = readCloudForecast(await response.json());
      if (!values.size) throw new Error('No hourly forecast');
      if (request.signal.aborted) return;
      setForecast(values);
      setForecastStatus('idle');
    } catch {
      if (!request.signal.aborted) setForecastStatus('unavailable');
    }
  };
  const [chosenNight, setChosenNight] = useState<number | null>(null);
  const start = chosenNight ?? getObservingNight(date, location.timeZone);
  const plan = useMemo(() => getTonightPlan(start, location), [start, location]);
  const target = plan.targets.find(({ id }) => id === selected) ?? plan.targets[0];
  const recommendations = plan.targets.filter(({ best }) => best).slice(0, 3);
  const fraction = Math.max(0, Math.min(1, (date.getTime() - start) / (plan.end - start)));
  const selectedTime = start + fraction * (plan.end - start);
  const sampleIndex = Math.round(fraction * (target.samples.length - 1));
  const sample = target.samples[sampleIndex];
  const path = target.samples.map((sample, index) =>
    `${index === 0 ? 'M' : 'L'} ${chartX((sample.timestamp - start) / (plan.end - start)).toFixed(2)} ${chartY(sample.altitude).toFixed(2)}`,
  ).join(' ');
  const goTo = (timestamp: number) => {
    setChosenNight(start);
    onSelect(target.id);
    setIsPlaying(false);
    setSimulationTime(new Date(timestamp));
  };

  return (
    <section className="tonight-planner" aria-labelledby="tonight-title">
      <div className="tonight-heading">
        <h2 id="tonight-title">Tonight from here</h2>
        <span>{new Intl.DateTimeFormat(undefined, { timeZone: location.timeZone, weekday: 'short', month: 'short', day: 'numeric' }).format(start)}</span>
      </div>
      <div className="tonight-phase">
        <span>{plan.moonPhase}</span>
        <button type="button" className="subtle-button" onClick={() => { setFocusedBody(target.id); setViewMode('augmented-sky'); }}>Find {target.name} in live AR</button>
        <button type="button" className="subtle-button" onClick={() => setViewMode('planet-visibility')}>Planet visibility calendar</button>
      </div>
      {recommendations.length ? (
        <div className="tonight-targets" role="group" aria-label="Recommended observing targets">
          {recommendations.map(({ name, id, best }) => {
            if (!best) return null;
            const cover = forecast && hourlyCloudCover(forecast, best.timestamp);
            return (
            <button type="button" className="subtle-button" key={id} aria-pressed={target.id === id} onClick={() => onSelect(id)}>
              <strong>{name}</strong><span>{clock(best.timestamp, location.timeZone)} · {compassDirection(best.azimuth)} · {Math.round(best.altitude)}°</span>
              {id !== 'moon' && <span>{describeMoonInterference(best)}</span>}
              {typeof cover === 'number' && <span>{cover}% forecast cloud cover</span>}
            </button>
            );
          })}
        </div>
      ) : <p className="source-note">No targets reach 10° altitude after civil twilight in this window.</p>}
      <div className="tonight-forecast">
        {!forecast && <button type="button" className="subtle-button" disabled={forecastStatus === 'loading'} onClick={() => void loadForecast()}>
          {forecastStatus === 'loading' ? 'Loading cloud forecast…' : 'Load cloud forecast'}
        </button>}
        {!forecast && <small className="source-note">Sends your location rounded to 0.1° to Open-Meteo.</small>}
        {forecastStatus === 'unavailable' && <span className="source-note" role="status">No cloud forecast could be loaded.</span>}
        {forecast && <span className="source-note">{recommendations.some(({ best }) => best && hourlyCloudCover(forecast, best.timestamp) !== undefined)
          ? 'Hourly cloud estimates from' : 'No cloud estimate for these hours. Source:'} <a href={forecastSource} target="_blank" rel="noreferrer">Open-Meteo ↗</a></span>}
      </div>
      <label className="field-label" htmlFor="tonight-target">Altitude chart target</label>
      <select id="tonight-target" value={target.id} onChange={(event) => onSelect(event.target.value)}>
        {plan.targets.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
      <svg className="tonight-chart" viewBox="0 0 328 146" role="img" aria-label={`${target.name} altitude through the night`} onClick={(event) => {
        const point = svgPoint(event);
        if (point && point.x >= 26 && point.x <= 318) {
          const index = Math.round((point.x - 26) / 292 * (target.samples.length - 1));
          goTo(target.samples[index].timestamp);
        }
      }}>
        <rect x="26" y="9" width="292" height="116" rx="4" fill="#050b17" />
        {plan.daylight.slice(0, -1).map((day, index) => day && (
          <rect key={index} x={chartX(index / (plan.daylight.length - 1))} y="9" width={292 / (plan.daylight.length - 1) + 0.3} height="116" fill="#6a4e37" opacity="0.42" />
        ))}
        {[60, 30, 0, -30, -60].map((altitude) => (
          <g key={altitude}><line x1="26" x2="318" y1={chartY(altitude)} y2={chartY(altitude)} stroke={altitude === 0 ? '#8596ae' : '#283850'} /><text x="21" y={chartY(altitude) + 3} textAnchor="end">{altitude}°</text></g>
        ))}
        <path d={path} fill="none" stroke="#77edf0" strokeWidth="2.3" />
        <line x1={chartX(fraction)} x2={chartX(fraction)} y1="9" y2="125" stroke="#fff1ba" strokeDasharray="3 3" />
        <circle cx={chartX((sample.timestamp - start) / (plan.end - start))} cy={chartY(sample.altitude)} r="3.5" fill="#ffe29a" />
        {[0, 0.25, 0.5, 0.75, 1].map((part) => <text key={part} x={chartX(part)} y="140" textAnchor={part === 1 ? 'end' : part === 0 ? 'start' : 'middle'}>{clock(start + part * (plan.end - start), location.timeZone)}</text>)}
      </svg>
      <div className="tonight-scrub">
        <label className="field-label" htmlFor="tonight-time">{clock(selectedTime, location.timeZone)} · {sample.altitude.toFixed(1)}° altitude</label>
        <input id="tonight-time" aria-label="Preview the night" aria-valuetext={clock(selectedTime, location.timeZone)} type="range"
          min={start} max={plan.end} step={15 * 60_000} value={selectedTime} onChange={(event) => goTo(Number(event.target.value))} />
        {target.best && <button className="subtle-button" type="button" onClick={() => goTo(target.best!.timestamp)}>Best time</button>}
      </div>
      {target.id === 'moon' && <button type="button" className="subtle-button" onClick={() => setViewMode('moon-perspectives')}>Compare lunar perspectives</button>}
      {target.id === 'jupiter' && <button type="button" className="subtle-button" onClick={() => { goTo(selectedTime); setFocusedBody('jupiter'); setViewMode('jupiter-telescope'); }}>Open Jupiter telescope</button>}
      <div className="tonight-navigation">
        <button className="subtle-button" type="button" onClick={() => setChosenNight(getLocalNoon(new Date(start), location.timeZone, -1))}>Previous night</button>
        <button className="subtle-button" type="button" onClick={() => setChosenNight(plan.end)}>Next night</button>
      </div>
      <p className="source-note">Shading marks the Sun above −6°. Suggested times use modeled altitude above a clear horizon and your selected time zone.</p>
    </section>
  );
};
