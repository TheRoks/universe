import { useMemo } from 'react';
import { useTime } from '../../hooks/useTime';
import { formatDuration, getEarthDaylight, observerCities } from '../../utils/earthDaylight';

const formatClock = (date: Date, timeZone: string) => new Intl.DateTimeFormat(undefined, {
  timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short',
}).format(date);

export const EarthDaylight = ({ currentTime, onOpenSky }: { currentTime: Date | null; onOpenSky: () => void }) => {
  const {
    observerLocation, setObserverLocation, setViewMode, showEarthTerminator, setShowEarthTerminator,
  } = useTime();
  const second = currentTime ? Math.floor(currentTime.getTime() / 1000) : null;
  const daylight = useMemo(() => observerLocation && second !== null
    ? getEarthDaylight(observerLocation, new Date(second * 1000))
    : null, [observerLocation, second]);
  const next = daylight?.isDay ? daylight.sunset : daylight?.sunrise;
  const selectedCity = observerCities.some((city) => city.name === observerLocation?.name) ? observerLocation?.name : '';

  return (
    <section className="earth-daylight live-measurements" aria-labelledby="earth-daylight-title">
      <div className="subsection-heading"><h3 id="earth-daylight-title">Daylight on Earth</h3></div>
      <label className="field-label" htmlFor="earth-city">Pin a city</label>
      <select id="earth-city" value={selectedCity} onChange={(event) => {
        const city = observerCities.find(({ name }) => name === event.target.value);
        if (city) setObserverLocation(city);
      }}>
        <option value="" disabled>Select a city</option>
        {observerCities.map(({ name }) => <option key={name}>{name}</option>)}
      </select>
      <p className="source-note">You can also click the globe to pin coordinates. Globe pins use UTC.</p>
      {daylight && observerLocation && currentTime && (
        <div className="earth-location-data">
          <div className="metric-row">
            <strong>{observerLocation.name ?? `${observerLocation.latitude.toFixed(2)}°, ${observerLocation.longitude.toFixed(2)}°`}</strong>
            <time dateTime={currentTime.toISOString()}>{formatClock(currentTime, observerLocation.timeZone)}</time>
          </div>
          <div className="metric-row"><span>Sun altitude</span><strong>{daylight.altitude.toFixed(1)}°</strong></div>
          <div className="metric-row">
            <span>{daylight.isDay ? 'Daylight remaining' : 'Until sunrise'}</span>
            <strong>{next ? formatDuration(next.getTime() - currentTime.getTime()) : 'No crossing within 2 days'}</strong>
          </div>
          {daylight.sunrise && <div className="metric-row"><span>Next sunrise</span><strong>{formatClock(daylight.sunrise, observerLocation.timeZone)}</strong></div>}
          {daylight.sunset && <div className="metric-row"><span>Next sunset</span><strong>{formatClock(daylight.sunset, observerLocation.timeZone)}</strong></div>}
          <button type="button" className="subtle-button" onClick={() => { onOpenSky(); setViewMode('observer-sky'); }}>View sky from here</button>
        </div>
      )}
      <label className="earth-layer-toggle"><input type="checkbox" checked={showEarthTerminator} onChange={(event) => setShowEarthTerminator(event.target.checked)} /> Show geometric day–night line</label>
      <button className="subtle-button" type="button" onClick={() => { onOpenSky(); setViewMode('observed-earth'); }}>View satellite observations</button>
      <a className="source-note" href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/" target="_blank" rel="noreferrer">Night lights · NASA Black Marble 2016 ↗</a>
    </section>
  );
};
