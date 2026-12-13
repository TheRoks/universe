import { useMemo, useState } from 'react';
import { SearchMoonPhase } from 'astronomy-engine';
import { MoonPair } from '../3d/MoonPair';
import { useCurrentTime, useTime, type ObserverLocation } from '../../hooks/useTime';
import { observerCities } from '../../utils/earthDaylight';
import { findSharedMoonWindow, getMoonGeometry, getMoonPerspective, type MoonAlignment, type MoonPerspective } from '../../utils/moonPerspectives';
import { compassDirection } from '../../utils/tonight';
import { ShareExperience } from './ShareExperience';

const hour = 3_600_000;
const phases = [
  { angle: 0, name: 'New Moon' },
  { angle: 90, name: 'First quarter' },
  { angle: 180, name: 'Full Moon' },
  { angle: 270, name: 'Last quarter' },
];

const phaseName = (angle: number) => {
  const match = phases.find((phase) => Math.abs((angle - phase.angle + 540) % 360 - 180) < 0.6);
  if (match) return match.name;
  if (angle < 90) return 'Waxing crescent';
  if (angle < 180) return 'Waxing gibbous';
  return angle < 270 ? 'Waning gibbous' : 'Waning crescent';
};

const utc = (stamp: number) => new Date(stamp).toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
const localClock = (timeZone: string, stamp: number) => new Intl.DateTimeFormat(undefined, {
  timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).format(stamp);
const coordinates = (latitude: number, longitude: number) =>
  `${Math.abs(latitude).toFixed(1)}° ${latitude < 0 ? 'S' : 'N'} · ${Math.abs(longitude).toFixed(1)}° ${longitude < 0 ? 'W' : 'E'}`;

const defaultCity = (name: string) => observerCities.find((city) => city.name === name) ?? observerCities[0];

const LocalMoon = ({ location, stamp, view, side, onOpen }: {
  location: ObserverLocation;
  stamp: number;
  view: MoonPerspective;
  side: string;
  onOpen: () => void;
}) => (
  <section className="moon-local" aria-label={`${side} observer readings`}>
    <p>{localClock(location.timeZone, stamp)} local · {view.altitude < 0 ? 'Moon below horizon' : view.sunAltitude > 0 ? 'Moon above horizon · daylight' : 'Moon above horizon'}</p>
    <dl>
      <div><dt>Altitude</dt><dd>{view.altitude.toFixed(1)}° {compassDirection(view.azimuth)}</dd></div>
      <div><dt>Phase illumination</dt><dd>{(view.illuminated * 100).toFixed(1)}%</dd></div>
      <div><dt>Angular diameter</dt><dd>{view.diameterArcmin.toFixed(1)}′</dd></div>
      <div><dt>Lunar north clockwise</dt><dd>{(Math.round(view.northAngle) % 360)}°</dd></div>
    </dl>
    <button type="button" className="subtle-button" onClick={onOpen}>Open {location.name ?? 'observer'} in Sky</button>
  </section>
);

const ComparisonAt = ({ initial }: { initial: number }) => {
  const { observerLocation, setObserverLocation, setSimulationTime, setIsPlaying, setFocusedBody, setViewMode } = useTime();
  const [stamp, setStamp] = useState(initial);
  const [anchor, setAnchor] = useState(initial);
  const [leftId, setLeftId] = useState(observerLocation ? 'observer' : 'Amsterdam');
  const [rightId, setRightId] = useState('Cape Town');
  const [alignment, setAlignment] = useState<MoonAlignment>('horizon');
  const leftLocation = leftId === 'observer' && observerLocation ? observerLocation : defaultCity(leftId);
  const rightLocation = rightId === 'observer' && observerLocation ? observerLocation : defaultCity(rightId);
  const geometry = useMemo(() => getMoonGeometry(new Date(stamp)), [stamp]);
  const left = useMemo(() => getMoonPerspective(geometry, leftLocation, alignment), [geometry, leftLocation, alignment]);
  const right = useMemo(() => getMoonPerspective(geometry, rightLocation, alignment), [geometry, rightLocation, alignment]);
  const sharedWindow = useMemo(() => findSharedMoonWindow(anchor, leftLocation, rightLocation), [anchor, leftLocation, rightLocation]);
  const difference = Math.abs((left.northAngle - right.northAngle + 540) % 360 - 180);

  const updateCenter = (time: number) => {
    setStamp(time);
    setAnchor(time);
  };

  const jumpToPhase = (angle: number) => {
    const next = SearchMoonPhase(angle, new Date(stamp + 1000), 35);
    if (next) updateCenter(next.date.getTime());
  };

  const openSky = (location: ObserverLocation) => {
    setObserverLocation(location);
    setIsPlaying(false);
    setSimulationTime(new Date(stamp));
    setFocusedBody('moon');
    setViewMode('observer-sky');
  };

  return (
    <section className="eclipse-replay moon-perspectives" aria-labelledby="moon-perspectives-title">
      <header className="replay-header">
        <div><p className="eyebrow">Observer sky · lunar phases</p><h1 id="moon-perspectives-title">One Moon, two horizons</h1></div>
        <button type="button" className="subtle-button" onClick={() => openSky(leftLocation)}>Return to Sky</button>
      </header>
      <div className="moon-comparison-controls">
        <label className="field-label">Scene time · UTC
          <input type="datetime-local" value={new Date(stamp).toISOString().slice(0, 19)} step="1" onChange={(event) => {
            const next = Date.parse(event.target.value + 'Z');
            if (Number.isFinite(next)) updateCenter(next);
          }} />
        </label>
        <div className="comparison-switches" role="group" aria-label="Moon alignment">
          <button type="button" className="subtle-button" aria-pressed={alignment === 'horizon'} onClick={() => setAlignment('horizon')}>Horizon up</button>
          <button type="button" className="subtle-button" aria-pressed={alignment === 'celestial'} onClick={() => setAlignment('celestial')}>Celestial north up</button>
        </div>
      </div>
      <div className="moon-site-controls">
        {([
          { side: 'Left', selected: leftId, select: setLeftId },
          { side: 'Right', selected: rightId, select: setRightId },
        ] as const).map(({ side, selected, select }) => (
          <label key={side} className="field-label">{side} observer
            <select value={selected} onChange={(event) => select(event.target.value)}>
              {observerLocation && <option value="observer">Current observer location</option>}
              {observerCities.map(({ name }) => <option key={name}>{name}</option>)}
            </select>
          </label>
        ))}
      </div>
      <figure className="moon-perspective-figure">
        <div className="moon-pair-canvas"><MoonPair left={left} right={right} /></div>
        <figcaption>{phaseName(geometry.phase)} · {difference.toFixed(0)}° between lunar north directions</figcaption>
      </figure>
      <div className="moon-local-grid">
        <LocalMoon side="Left" location={leftLocation} stamp={stamp} view={left} onOpen={() => openSky(leftLocation)} />
        <LocalMoon side="Right" location={rightLocation} stamp={stamp} view={right} onOpen={() => openSky(rightLocation)} />
      </div>
      <div className="moon-time-tools">
        <label className="field-label">Preview around this time
          <input type="range" min={anchor - 12 * hour} max={anchor + 12 * hour} step={15 * 60_000} value={stamp} aria-valuetext={utc(stamp)} onChange={(event) => setStamp(Number(event.target.value))} />
        </label>
        {sharedWindow && <button type="button" className="subtle-button" onClick={() => setStamp(sharedWindow.timestamp)}>Both above horizon</button>}
        <div className="comparison-switches" role="group" aria-label="Next lunar phase">
          {phases.filter(({ angle }) => angle > 0).map(({ angle, name }) => (
            <button type="button" className="subtle-button" key={angle} onClick={() => jumpToPhase(angle)}>Next {name.toLowerCase()}</button>
          ))}
        </div>
      </div>
      <p className="source-note">Horizon up aligns each disk to the observer’s local vertical. Gold ticks mark lunar north. The geocentric disk center shows where Earth is overhead on the Moon. At this time it is {coordinates(geometry.subEarth.latitude, geometry.subEarth.longitude)}. The viewer lightly brightens the unlit surface so its shape stays visible.</p>
      <div className="stellar-sources">
        <a className="source-note" href="https://svs.gsfc.nasa.gov/4720/" target="_blank" rel="noreferrer">NASA LRO surface map ↗</a>
        <a className="source-note" href="https://svs.gsfc.nasa.gov/gallery/moonphase/" target="_blank" rel="noreferrer">NASA Moon phase and libration ↗</a>
      </div>
      <ShareExperience timestamp={stamp} focus="moon" />
    </section>
  );
};

export const MoonPerspectives = () => {
  const date = useCurrentTime();
  return date ? <ComparisonAt initial={date.getTime()} /> : null;
};
