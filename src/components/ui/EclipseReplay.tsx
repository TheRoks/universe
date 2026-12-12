import { ShareExperience } from './ShareExperience';
import { useMemo, useState } from 'react';
import { EclipsePlanner } from './EclipsePlanner';
import type { ObserverLocation } from '../../hooks/useTime';
import { EclipseGlobe } from '../3d/EclipseGlobe';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { eclipseStart, eclipseEnd, eclipseLocations, eclipseSource, getEclipseDisks, getGlobalReplayEclipse, getLocalReplayEclipse } from '../../utils/eclipseReplay';

const formatClock = (date: Date, timeZone: string) => new Intl.DateTimeFormat(undefined, {
  timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
}).format(date);

export const EclipseReplay = () => {
  const { observerLocation, setSimulationTime, setViewMode } = useTime();
  const time = useCurrentTime();
  const [perspective, setPerspective] = useState<'orbit' | 'observer' | 'map'>('orbit');
  const [openedMap, setOpenedMap] = useState(false);
  const [locationIndex, setLocationIndex] = useState(0);
  const [mapPin, setMapPin] = useState<(ObserverLocation & { name: string }) | null>(null);
  const locations = useMemo(() => [
    ...eclipseLocations,
    ...(observerLocation ? [{ ...observerLocation, name: observerLocation.name ?? 'Your observer' }] : []),
    ...(mapPin ? [mapPin] : []),
  ], [mapPin, observerLocation]);
  const location = locations[locationIndex] ?? locations[0];
  const global = useMemo(() => getGlobalReplayEclipse(), []);
  const local = useMemo(() => getLocalReplayEclipse(location), [location]);
  const date = time && time.getTime() >= eclipseStart && time.getTime() <= eclipseEnd ? time : global.peak.date;
  const disks = perspective === 'observer' ? getEclipseDisks(date, location) : null;
  const contacts = local ? [
    { label: 'Partial eclipse begins', event: local.partial_begin },
    { label: 'Totality begins', event: local.total_begin },
    { label: 'Peak eclipse', event: local.peak },
    { label: 'Totality ends', event: local.total_end },
    { label: 'Partial eclipse ends', event: local.partial_end },
  ] : [];
  const totality = local?.total_begin && local.total_end
    ? Math.round((local.total_end.time.date.getTime() - local.total_begin.time.date.getTime()) / 1000)
    : null;

  return (
    <section className="eclipse-replay" aria-labelledby="eclipse-replay-title">
      <header className="replay-header">
        <div><p className="eyebrow">2 August 2027</p><h1 id="eclipse-replay-title">Total solar eclipse</h1></div>
        <button type="button" className="subtle-button" onClick={() => setViewMode('solar-system')}>Return to Orbit</button>
      </header>
      <div className="comparison-switches eclipse-perspectives" role="group" aria-label="Eclipse perspective">
        <button type="button" className="subtle-button" aria-pressed={perspective === 'orbit'} onClick={() => setPerspective('orbit')}>From space</button>
        <button type="button" className="subtle-button" aria-pressed={perspective === 'observer'} onClick={() => setPerspective('observer')}>From the ground</button>
        <button type="button" className="subtle-button" aria-pressed={perspective === 'map'} onClick={() => { setOpenedMap(true); setPerspective('map'); }}>Plan on map</button>
      </div>
      {openedMap && <div hidden={perspective !== 'map'}>
        <EclipsePlanner onGround={(pin, peak) => {
          setMapPin(pin);
          setLocationIndex(eclipseLocations.length + (observerLocation ? 1 : 0));
          setSimulationTime(peak);
          setPerspective('observer');
        }} />
      </div>}
      {perspective !== 'map' && <div className="replay-layout">
        <div className="replay-visual">
          {disks ? (
            <svg className="eclipse-disks" viewBox="-2.7 -1.55 5.4 3.1" role="img" aria-label={`Apparent Sun and Moon disks from ${location.name}`}>
              <circle r={disks.sunRadius} fill="#ffdd95" stroke="#ffe8bd" strokeWidth="0.012" />
              <circle cx={-disks.x} cy={-disks.y} r={disks.moonRadius} fill="#101321" stroke="#516279" strokeWidth="0.009" />
            </svg>
          ) : <EclipseGlobe date={date} location={location} />}
          <div className="replay-legend">{disks ? `Sun altitude ${disks.sunAltitude.toFixed(1)}° · Celestial north is up` : 'Gold line · Center of the lunar shadow path'}</div>
        </div>
        <div className="replay-local">
          <label className="field-label" htmlFor="eclipse-location">Observer location</label>
          <select id="eclipse-location" value={locationIndex} onChange={(event) => setLocationIndex(Number(event.target.value))}>
            {locations.map((item, index) => <option key={index} value={index}>{item.name}</option>)}
          </select>
          <p className="replay-peak"><strong>{local ? `${(local.obscuration * 100).toFixed(1)}%` : 'Outside visibility'}</strong>
            <span>{local ? `Sun covered at peak${totality ? ` · ${Math.floor(totality / 60)}m ${totality % 60}s totality` : ''}` : 'No local eclipse for this event'}</span>
          </p>
          <div className="replay-contacts">
            {contacts.flatMap(({ label, event }) => event ? (
              <button className="subtle-button" key={label} type="button" onClick={() => setSimulationTime(event.time.date)}>
                <span>{label}</span><time dateTime={event.time.date.toISOString()}>{formatClock(event.time.date, location.timeZone)}</time>
              </button>
            ) : [])}
          </div>
          {local && <small className="source-note">Contact times use {location.timeZone}.</small>}
          <a className="source-note" href={eclipseSource} target="_blank" rel="noreferrer">NASA GSFC eclipse predictions ↗</a>
        </div>
      </div>}
      <div className="replay-timeline">
        <label className="field-label" htmlFor="eclipse-time">Replay time <time dateTime={date.toISOString()}>{formatClock(date, 'UTC')} UTC</time></label>
        <input id="eclipse-time" type="range" min={eclipseStart} max={eclipseEnd} step={1000} value={date.getTime()}
          aria-valuetext={`${formatClock(date, 'UTC')} UTC`} onChange={(event) => setSimulationTime(new Date(Number(event.target.value)))} />
        <button className="subtle-button" type="button" onClick={() => setSimulationTime(global.peak.date)}>Global peak</button>
      </div>
      <ShareExperience timestamp={date.getTime()} />
    </section>
  );
};
