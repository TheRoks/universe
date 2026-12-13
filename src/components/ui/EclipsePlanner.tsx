import { useMemo, useState } from 'react';
import { eclipsePath } from '../../data/eclipse2027Path';
import type { EclipseEdition } from '../../data/eclipseEvents';
import { surfaceMaps } from '../../data/surfaces';
import type { ObserverLocation } from '../../hooks/useTime';
import { eclipseObscuration, getEclipseDisks, getShadowCoordinates, getLocalReplayEclipse } from '../../utils/eclipseReplay';

type Pin = ObserverLocation & { name: string };
const mapPoint = (latitude: number, longitude: number) => [(longitude + 180) * 2, (90 - latitude) * 2];
const pathPoints = (points: number[][]) => points.map((point) => point.join(',')).join(' ');
const north = eclipsePath.map(([lat, lon]) => mapPoint(lat, lon));
const south = eclipsePath.map(([, , lat, lon]) => mapPoint(lat, lon));
const center = eclipsePath.map(([, , , , lat, lon]) => mapPoint(lat, lon));
const boundaries = pathPoints([...north, ...south.slice().reverse()]);
const centerLine = pathPoints(center);
const pinLabels = ['A', 'B'] as const;
const pinColors = ['#7df1e8', '#f4c98e'];
const clock = (date: Date, zone: string) => new Intl.DateTimeFormat(undefined, {
  timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
}).format(date);

const icsTime = (date: Date) => date.toISOString().replaceAll('-', '').replaceAll(':', '').replace(/\.\d{3}Z$/, 'Z');

const downloadCalendar = (edition: EclipseEdition, pin: Pin, eclipse: NonNullable<ReturnType<typeof getLocalReplayEclipse>>) => {
  const contents = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Orbital//Eclipse Planner//EN',
    'BEGIN:VEVENT',
    'UID:orbital-' + edition.id + '-' + pin.latitude + '-' + pin.longitude + '@orbital',
    'DTSTAMP:' + icsTime(new Date()),
    'DTSTART:' + icsTime(eclipse.partial_begin.time.date),
    'DTEND:' + icsTime(eclipse.partial_end.time.date),
    'SUMMARY:Solar eclipse - ' + pin.name,
    'GEO:' + pin.latitude + ';' + pin.longitude,
    'DESCRIPTION:Local circumstances estimated with Astronomy Engine.',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `orbital-eclipse-${edition.id === '2027-08-02' ? '2027' : edition.id}.ics`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
};

export const EclipsePlanner = ({ edition, date, initialPin, onGround }: { edition: EclipseEdition; date: Date; initialPin: Pin | null; onGround: (pin: Pin, date?: Date) => void }) => {
  const [pins, setPins] = useState<[Pin, Pin]>([initialPin ?? edition.sites[0], edition.sites[1]]);
  const [active, setActive] = useState<0 | 1>(0);
  const [zoom, setZoom] = useState(1.6);
  const [mapCenter, setMapCenter] = useState(() => mapPoint(...edition.mapCenter));
  const shadow = getShadowCoordinates(date);
  const shadowPoint = shadow && mapPoint(shadow.latitude, shadow.longitude);
  const [first, second] = pins;
  const localA = useMemo(() => getLocalReplayEclipse(first, edition), [edition, first]);
  const localB = useMemo(() => getLocalReplayEclipse(second, edition), [edition, second]);
  const isAugust2027 = edition.id === '2027-08-02';
  const modeledPath = useMemo(() => {
    const segments: number[][][] = [[]];
    for (let timestamp = edition.start; timestamp <= edition.end; timestamp += 120_000) {
      const point = getShadowCoordinates(new Date(timestamp));
      if (!point) continue;
      const next = mapPoint(point.latitude, point.longitude);
      const segment = segments[segments.length - 1];
      const previous = segment[segment.length - 1];
      if (previous && Math.abs(next[0] - previous[0]) > 360) segments.push([next]);
      else segment.push(next);
    }
    return segments.filter((segment) => segment.length > 1).map(pathPoints);
  }, [edition]);
  const pin = pins[active];
  const width = 720 / zoom;
  const height = 360 / zoom;
  const x = Math.max(0, Math.min(720 - width, mapCenter[0] - width / 2));
  const y = Math.max(0, Math.min(360 - height, mapCenter[1] - height / 2));
  const setPin = (next: Pin) => setPins((previous) => active === 0 ? [next, previous[1]] : [previous[0], next]);
  const setCoordinates = (latitude: number, longitude: number) => setPin({
    latitude: Math.round(latitude * 10_000) / 10_000,
    longitude: Math.round(longitude * 10_000) / 10_000,
    name: 'Pin ' + pinLabels[active],
    timeZone: 'UTC',
  });

  return (
    <section className="eclipse-planner" aria-label="Compare eclipse locations">
      <div className="eclipse-map-controls">
        <fieldset>
          <legend className="field-label">Pin to place</legend>
          {pinLabels.map((label, index) => <label key={label}><input type="radio" name="active-eclipse-pin" checked={active === index} onChange={() => setActive(index === 0 ? 0 : 1)} />Pin {label}</label>)}
        </fieldset>
        <label className="field-label">Map zoom
          <input type="range" min="1" max="4" step="0.1" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
        </label>
        <button type="button" className="subtle-button" onClick={() => setMapCenter(mapPoint(pin.latitude, pin.longitude))}>Center on pin {pinLabels[active]}</button>
      </div>
      <svg className="eclipse-path-map" viewBox={[x, y, width, height].join(' ')} role="img" aria-label={isAugust2027 ? "Map of the 2027 path of totality. Click to place the selected pin." : `Shadow path map for ${edition.dateLabel}. Click to place the selected pin.`}
        onClick={(event) => {
          const svg = event.currentTarget;
          const transform = svg.getScreenCTM();
          if (!transform) return;
          const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
          if (point.x < x || point.x > x + width || point.y < y || point.y > y + height) return;
          setCoordinates(90 - point.y / 2, point.x / 2 - 180);
        }}>
        <image href={surfaceMaps.earth} width="720" height="360" opacity=".8" />
        {isAugust2027 && <polygon points={boundaries} fill="#f3bd6c" fillOpacity=".53" stroke="#ffd288" strokeWidth=".75" vectorEffect="non-scaling-stroke" />}
        {(isAugust2027 ? [centerLine] : modeledPath).map((line) => <polyline key={line} points={line} fill="none" stroke="#fff1b7" strokeWidth="1.15" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />)}
        {shadowPoint && <circle cx={shadowPoint[0]} cy={shadowPoint[1]} r={5 / zoom} fill="none" stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
        {pins.map((location, index) => {
          const [px, py] = mapPoint(location.latitude, location.longitude);
          return <g key={pinLabels[index]}>
            <circle cx={px} cy={py} r={3.6 / zoom} fill={pinColors[index]} stroke="#081427" vectorEffect="non-scaling-stroke" />
            <text x={px + 5 / zoom} y={py - 3 / zoom} fill={pinColors[index]} fontSize={10 / zoom} paintOrder="stroke" stroke="#081427" strokeWidth={2 / zoom}>{pinLabels[index]}</text>
          </g>;
        })}
      </svg>
      <form className="eclipse-map-controls" key={pinLabels[active] + pin.latitude + ',' + pin.longitude} onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        setCoordinates(Number(fields.get('latitude')), Number(fields.get('longitude')));
      }}>
        <label className="field-label">Latitude<input name="latitude" type="number" step="any" min="-90" max="90" defaultValue={pin.latitude} required /></label>
        <label className="field-label">Longitude<input name="longitude" type="number" step="any" min="-180" max="180" defaultValue={pin.longitude} required /></label>
        <button type="submit" className="subtle-button">Place pin {pinLabels[active]}</button>
        <label className="field-label">City preset
          <select value={edition.sites.some((item) => item.name === pin.name) ? pin.name : ''} onChange={(event) => {
            const city = edition.sites.find(({ name }) => name === event.target.value);
            if (city) setPin(city);
          }}>
            <option value="" disabled>Choose a city</option>
            {edition.sites.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </label>
      </form>
      <p className="source-note">Both pins at {clock(date, 'UTC')} UTC</p>
      <div className="eclipse-pin-grid">
        {pins.map((location, index) => {
          const local = index === 0 ? localA : localB;
          const disks = getEclipseDisks(date, location);
          const phase = local?.kind === 'annular' ? 'Annularity' : 'Totality';
          const seconds = local?.total_begin && local.total_end
            ? Math.round((local.total_end.time.date.getTime() - local.total_begin.time.date.getTime()) / 1000)
            : 0;
          return <article className="eclipse-pin" key={pinLabels[index]}>
            <h2>{pinLabels[index]} · {location.name}</h2>
            <p className="source-note">{location.latitude.toFixed(3)}°, {location.longitude.toFixed(3)}° · {location.timeZone}</p>
            <p className="source-note">Sun altitude {disks.sunAltitude.toFixed(1)}° · {disks.sunAltitude < 0 ? 'Below horizon' : `${(eclipseObscuration(disks) * 100).toFixed(1)}% covered now`}</p>
            <button type="button" className="subtle-button" onClick={() => onGround(location)}>View current instant from pin {pinLabels[index]}</button>
            {local ? (
              <>
                <dl>
                  <div><dt>Partial begins</dt><dd>{clock(local.partial_begin.time.date, location.timeZone)}</dd></div>
                  {seconds > 0 && <div><dt>{phase} begins</dt><dd>{clock(local.total_begin!.time.date, location.timeZone)}</dd></div>}
                  <div><dt>Peak at</dt><dd>{clock(local.peak.time.date, location.timeZone)}</dd></div>
                  {seconds > 0 && <div><dt>{phase} ends</dt><dd>{clock(local.total_end!.time.date, location.timeZone)}</dd></div>}
                  <div><dt>Partial ends</dt><dd>{clock(local.partial_end.time.date, location.timeZone)}</dd></div>
                  <div><dt>Solar disk covered</dt><dd>{(local.obscuration * 100).toFixed(1)}%</dd></div>
                  <div><dt>{phase} duration</dt><dd>{seconds ? Math.floor(seconds / 60) + 'm ' + seconds % 60 + 's' : 'Partial eclipse'}</dd></div>
                  <div><dt>Sun altitude at peak</dt><dd>{local.peak.altitude.toFixed(1)}°</dd></div>
                </dl>
                <div className="comparison-switches">
                  <button type="button" className="subtle-button" onClick={() => onGround(location, local.peak.time.date)}>View peak from pin {pinLabels[index]}</button>
                  <button type="button" className="subtle-button" onClick={() => downloadCalendar(edition, location, local)}>Calendar for pin {pinLabels[index]}</button>
                </div>
              </>
            ) : <p>No local eclipse for this event.</p>}
          </article>;
        })}
      </div>
      <p className="source-note">{isAugust2027 ? 'The gold band shows the published path of totality.' : 'The dashed line shows the modeled central path.'} The white ring marks the shadow axis at the replay time. Local estimates use Astronomy Engine and a clear horizon.</p>
      <a className="source-note" href={edition.pathSource} target="_blank" rel="noreferrer">Eclipse Predictions by Fred Espenak, NASA’s GSFC ↗</a>
    </section>
  );
};
