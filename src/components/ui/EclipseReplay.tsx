import { ShareExperience } from './ShareExperience';
import { useMemo, useState } from 'react';
import { EclipsePlanner } from './EclipsePlanner';
import type { ObserverLocation } from '../../hooks/useTime';
import { EclipseGlobe } from '../3d/EclipseGlobe';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { eclipseEditionAt, eclipseEditions, type EclipseEdition } from '../../data/eclipseEvents';
import { getEclipseDisks, getGlobalReplayEclipse, getLocalReplayEclipse } from '../../utils/eclipseReplay';

const sameSite = (first: ObserverLocation, second: ObserverLocation) =>
  first.latitude === second.latitude && first.longitude === second.longitude && first.timeZone === second.timeZone;

const formatClock = (date: Date, timeZone: string) => new Intl.DateTimeFormat(undefined, {
  timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
}).format(date);

export const EclipseReplay = () => {
  const date = useCurrentTime();
  const edition = eclipseEditionAt(date?.getTime() ?? NaN);
  return <EclipseAt key={edition.id} edition={edition} time={date} />;
};

const EclipseAt = ({ edition, time }: { edition: EclipseEdition; time: Date | null }) => {
  const { observerLocation, setSimulationTime, setViewMode, setIsPlaying, setFocusedBody, linkedMoment, setLinkedMoment } = useTime();
  const linkedLocation = linkedMoment?.view === 'eclipse-replay' && eclipseEditionAt(linkedMoment.timestamp).id === edition.id ? linkedMoment.location : null;
  const [perspective, setPerspective] = useState<'orbit' | 'observer' | 'map'>('orbit');
  const [openedMap, setOpenedMap] = useState(false);
  const [locationIndex, setLocationIndex] = useState(0);
  const [mapPin, setMapPin] = useState<(ObserverLocation & { name: string }) | null>(linkedLocation);
  const [preferMapPin, setPreferMapPin] = useState(Boolean(linkedLocation));
  const locations = useMemo(() => {
    const sites = [...edition.sites];
    if (observerLocation && !sites.some((site) => sameSite(site, observerLocation))) {
      sites.push({ ...observerLocation, name: observerLocation.name ?? 'Your observer' });
    }
    if (mapPin && !sites.some((site) => sameSite(site, mapPin))) sites.push(mapPin);
    return sites;
  }, [edition, mapPin, observerLocation]);
  const selectedIndex = preferMapPin && mapPin ? locations.findIndex((site) => sameSite(site, mapPin)) : locationIndex;
  const location = locations[selectedIndex] ?? locations[0];
  const global = useMemo(() => getGlobalReplayEclipse(edition), [edition]);
  const local = useMemo(() => getLocalReplayEclipse(location, edition), [location, edition]);
  const date = time && time.getTime() >= edition.start && time.getTime() <= edition.end ? time : global.peak.date;
  const disks = perspective === 'observer' ? getEclipseDisks(date, location) : null;
  const centralPhase = local?.kind === 'annular' ? 'Annularity' : 'Totality';
  const contacts = local ? [
    { label: 'Partial eclipse begins', event: local.partial_begin },
    { label: `${centralPhase} begins`, event: local.total_begin },
    { label: 'Peak eclipse', event: local.peak },
    { label: `${centralPhase} ends`, event: local.total_end },
    { label: 'Partial eclipse ends', event: local.partial_end },
  ] : [];
  const activeContact = contacts.find(({ event }) => event?.time.date.getTime() === date.getTime());
  const chooseInstant = (instant: Date) => {
    setIsPlaying(false);
    setSimulationTime(instant);
  };
  const openOrbit = () => {
    chooseInstant(date);
    setLinkedMoment({
      view: 'eclipse-replay', timestamp: date.getTime(), location,
      label: `${location.name} · ${activeContact?.label ?? `${edition.id.slice(0, 4)} solar eclipse`}`,
    });
    setFocusedBody('earth');
    setViewMode('solar-system');
  };
  const totality = local?.total_begin && local.total_end
    ? Math.round((local.total_end.time.date.getTime() - local.total_begin.time.date.getTime()) / 1000)
    : null;

  return (
    <section className="eclipse-replay" aria-labelledby="eclipse-replay-title">
      <header className="replay-header">
        <div><p className="eyebrow">{edition.dateLabel}</p><h1 id="eclipse-replay-title">{edition.title}</h1></div>
        <button type="button" className="subtle-button" onClick={openOrbit}>Open instant in Orbit</button>
      </header>
      <label className="field-label eclipse-edition-picker">Eclipse event
        <select value={edition.id} onChange={(event) => {
          const next = eclipseEditions.find(({ id }) => id === event.target.value);
          if (next) chooseInstant(getGlobalReplayEclipse(next).peak.date);
        }}>
          {eclipseEditions.map((choice) => <option key={choice.id} value={choice.id}>{choice.dateLabel} · {choice.title}</option>)}
        </select>
      </label>
      <div className="comparison-switches eclipse-perspectives" role="group" aria-label="Eclipse perspective">
        <button type="button" className="subtle-button" aria-pressed={perspective === 'orbit'} onClick={() => setPerspective('orbit')}>From space</button>
        <button type="button" className="subtle-button" aria-pressed={perspective === 'observer'} onClick={() => setPerspective('observer')}>From the ground</button>
        <button type="button" className="subtle-button" aria-pressed={perspective === 'map'} onClick={() => { setOpenedMap(true); setPerspective('map'); }}>Plan on map</button>
      </div>
      {openedMap && <div hidden={perspective !== 'map'}>
        <EclipsePlanner edition={edition} date={date} initialPin={location} onGround={(pin, peak) => {
          setMapPin(pin);
          setPreferMapPin(true);
          chooseInstant(peak ?? date);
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
          ) : <EclipseGlobe edition={edition} date={date} location={location} />}
          <div className="replay-legend">{disks ? `Sun altitude ${disks.sunAltitude.toFixed(1)}° · Celestial north is up` : 'Gold line · Center of the lunar shadow path'}</div>
        </div>
        <div className="replay-local">
          <label className="field-label" htmlFor="eclipse-location">Observer location</label>
          <select id="eclipse-location" value={selectedIndex} onChange={(event) => {
            setPreferMapPin(false);
            setLocationIndex(Number(event.target.value));
          }}>
            {locations.map((item, index) => <option key={index} value={index}>{item.name}</option>)}
          </select>
          <p className="replay-peak"><strong>{local ? `${(local.obscuration * 100).toFixed(1)}%` : 'Outside visibility'}</strong>
            <span>{local ? `Sun covered at peak${totality ? ` · ${Math.floor(totality / 60)}m ${totality % 60}s ${centralPhase.toLowerCase()}` : ''}` : 'No local eclipse for this event'}</span>
          </p>
          <div className="replay-contacts">
            {contacts.flatMap(({ label, event }) => event ? (
              <button className="subtle-button" key={label} type="button" aria-pressed={event.time.date.getTime() === date.getTime()} onClick={() => chooseInstant(event.time.date)}>
                <span>{label}{event.altitude < 0 && <small> · Sun below horizon</small>}</span><time dateTime={event.time.date.toISOString()}>{formatClock(event.time.date, location.timeZone)}</time>
              </button>
            ) : [])}
          </div>
          {local && <small className="source-note">Contact times use {location.timeZone}.</small>}
          <a className="source-note" href={edition.source} target="_blank" rel="noreferrer">NASA GSFC eclipse predictions ↗</a>
        </div>
      </div>}
      <div className="replay-timeline">
        <label className="field-label" htmlFor="eclipse-time">Replay time <time dateTime={date.toISOString()}>{formatClock(date, 'UTC')} UTC</time></label>
        <input id="eclipse-time" type="range" min={edition.start} max={edition.end} step={1000} value={date.getTime()}
          aria-valuetext={`${formatClock(date, 'UTC')} UTC`} onChange={(event) => chooseInstant(new Date(Number(event.target.value)))} />
        <button className="subtle-button" type="button" onClick={() => chooseInstant(global.peak.date)}>Global peak</button>
      </div>
      <ShareExperience timestamp={date.getTime()} />
    </section>
  );
};
