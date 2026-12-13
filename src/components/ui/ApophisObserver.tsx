import { useMemo, useState } from 'react';
import { surfaceMaps } from '../../data/surfaces';
import { apophisStart } from '../../data/apophisVectors';
import { useTime } from '../../hooks/useTime';
import { apophisEnd } from '../../utils/apophis';
import { apophisCoverage, apophisMotion, bestApophisWindow, observeApophis } from '../../utils/apophisObserver';
import { observerCities } from '../../utils/earthDaylight';
import { compassDirection } from '../../utils/tonight';
import { svgPoint } from '../../utils/svgPoint';

const clock = (timestamp: number, timeZone: string) => new Intl.DateTimeFormat('en-GB', {
  timeZone, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
}).format(timestamp);
const sampleStep = 300_000;

export const ApophisObserver = ({ timestamp, onSeek }: { timestamp: number; onSeek: (time: number) => void }) => {
  const { observerLocation } = useTime();
  const [cityIndex, setCityIndex] = useState(observerLocation ? -1 : 0);
  const location = cityIndex === -1 && observerLocation ? observerLocation : observerCities[cityIndex] ?? observerCities[0];
  const mapTime = Math.floor(timestamp / 60_000) * 60_000;
  const map = useMemo(() => apophisCoverage(mapTime), [mapTime]);
  const local = observeApophis(timestamp, location);
  const rate = apophisMotion(timestamp, location);
  const best = useMemo(() => bestApophisWindow(location), [location]);
  const track = useMemo(() => Array.from({ length: (apophisEnd - apophisStart) / sampleStep + 1 }, (_, index) => {
    const time = apophisStart + index * sampleStep;
    return { time, ...observeApophis(time, location) };
  }), [location]);
  const width = 550;
  const x = (time: number) => 38 + (time - apophisStart) / (apophisEnd - apophisStart) * width;
  const y = (altitude: number) => 16 + (90 - altitude) / 180 * 116;
  const polyline = (key: 'altitude' | 'sunAltitude') => track.map((point) => `${x(point.time).toFixed(2)},${y(point[key]).toFixed(2)}`).join(' ');

  return <section className="apophis-observer" aria-labelledby="apophis-observer-title">
    <div className="terrain-guide-header">
      <h2 id="apophis-observer-title">See Apophis from Earth</h2>
      <label className="field-label">Observer city
        <select value={cityIndex} onChange={(event) => setCityIndex(Number(event.target.value))}>
          {observerLocation && <option value={-1}>{observerLocation.name ?? 'Your observer location'}</option>}
          {observerCities.map((city, index) => <option key={city.name} value={index}>{city.name}</option>)}
        </select>
      </label>
    </div>
    <dl className="mars-sky-data">
      <div><dt>Local time</dt><dd>{clock(timestamp, location.timeZone)}</dd></div>
      <div><dt>Where to look</dt><dd>{local.altitude.toFixed(1)}° altitude · {compassDirection(local.azimuth)} ({local.azimuth.toFixed(0)}°)</dd></div>
      <div><dt>Motion against the stars</dt><dd>{rate.toFixed(1)} arcmin/min</dd></div>
      <div><dt>Estimated magnitude</dt><dd>{local.altitude > 0 && Number.isFinite(local.magnitude) ? local.magnitude.toFixed(1) : 'Below horizon'}</dd></div>
      <div><dt>Sun altitude</dt><dd>{local.sunAltitude.toFixed(1)}°</dd></div>
    </dl>
    <div className="apophis-observer-charts">
      <figure>
        <svg viewBox="0 0 720 360" role="img" aria-label="World map of where Apophis is above the horizon at the selected time">
          <image href={surfaceMaps.earth} width="720" height="360" opacity=".77" />
          <path d={map.brighterSky} fill="#e9b46b" opacity=".46" />
          <path d={map.afterTwilight} fill="#70e8da" opacity=".60" />
          <circle cx={(180 + location.longitude) * 2} cy={(90 - location.latitude) * 2} r="5" fill="#fff2bd" stroke="#10172a" strokeWidth="1.3" />
        </svg>
        <figcaption className="apophis-visibility-key"><span>Above horizon · Sun below −6°</span><span>Above horizon · Brighter sky</span></figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 610 160" role="img" aria-label={`Apophis and Sun altitude through the flyby from ${location.name ?? 'your observer location'}`} onClick={(event) => {
          const point = svgPoint(event);
          if (point && point.x >= 38 && point.x <= 588) onSeek(Math.round(apophisStart + (point.x - 38) / width * (apophisEnd - apophisStart)));
        }}>
          {[60, 30, 0, -30, -60].map((altitude) => <g key={altitude}><line x1="38" x2="588" y1={y(altitude)} y2={y(altitude)} stroke={altitude === 0 ? '#8596ae' : '#283850'} /><text x="33" y={y(altitude) + 3} textAnchor="end">{altitude}°</text></g>)}
          <polyline points={polyline('altitude')} fill="none" stroke="#7dece2" strokeWidth="2.2" />
          <polyline points={polyline('sunAltitude')} fill="none" stroke="#efbf81" strokeWidth="1.6" strokeDasharray="4 3" />
          <line x1={x(timestamp)} x2={x(timestamp)} y1="16" y2="132" stroke="#fff0c1" />
          <circle cx={x(timestamp)} cy={y(local.altitude)} r="3.5" fill="#fff0c1" />
          <text x="38" y="150">13 Apr · 12:00 UTC</text><text x="588" y="150" textAnchor="end">14 Apr · 08:00 UTC</text>
        </svg>
        <figcaption className="apophis-visibility-key"><span>Apophis altitude</span><span>Sun altitude</span></figcaption>
      </figure>
    </div>
    {best ? <button className="subtle-button" type="button" onClick={() => onSeek(best.timestamp)}>Jump to brightest candidate · {clock(best.timestamp, location.timeZone)}</button>
      : <p className="source-note">No five-minute sample places Apophis above 10° with the Sun below −6° at this location.</p>}
    <p className="source-note">The map samples the geometric horizon in 4° cells at one-minute intervals. Brightness uses an approximate phase model and omits atmospheric extinction, weather, local terrain, and light pollution. The forecast uses the bundled JPL Horizons solution 220, obtained 12 December 2026.</p>
    <a className="source-note" href="https://neo.ssa.esa.int/search-for-asteroids?des=99942+Apophis&tab=physprops" target="_blank" rel="noreferrer">ESA NEOCC photometric parameters ↗</a>
  </section>;
};
