import { ShareExperience } from './ShareExperience';
import { useMemo, useState } from 'react';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { getJupiterTelescope, jupiterVisibility, upcomingJupiterEvents } from '../../utils/jupiterTelescope';

const hour = 3_600_000;
const kindLabels = { transit: 'Transit', shadow: 'Shadow transit', occultation: 'Occultation' };
const format = (date: number, timeZone: string) => new Intl.DateTimeFormat(undefined, {
  timeZone, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short',
}).format(date);

export const JupiterTelescope = () => {
  const date = useCurrentTime();
  return date ? <TelescopeAt initialTime={date.getTime()} /> : null;
};

const TelescopeAt = ({ initialTime }: { initialTime: number }) => {
  const { observerLocation, setSimulationTime, setIsPlaying, setFocusedBody, setViewMode, setLinkedMoment } = useTime();
  const [stamp, setStamp] = useState(initialTime);
  const [start, setStart] = useState(initialTime);
  const [field, setField] = useState(8);
  const events = useMemo(() => upcomingJupiterEvents(start), [start]);
  const sky = getJupiterTelescope(new Date(stamp));
  const visibility = observerLocation && jupiterVisibility(new Date(stamp), observerLocation);
  const zone = observerLocation?.timeZone ?? 'UTC';
  const scale = 720 / (field * 60);
  const selectWindow = (offset: number) => {
    const next = start + offset;
    setStart(next);
    setStamp(next);
  };
  const selectedEvent = events.find(({ timestamp }) => timestamp === stamp);
  const eventLabel = selectedEvent ? `${selectedEvent.moon} · ${kindLabels[selectedEvent.kind]} ${selectedEvent.begins ? 'begins' : 'ends'}` : 'Jupiter telescope';
  const openInstant = (view: 'solar-system' | 'observer-sky') => {
    setLinkedMoment({ view: 'jupiter-telescope', timestamp: stamp, label: eventLabel });
    setIsPlaying(false);
    setSimulationTime(new Date(stamp));
    setFocusedBody('jupiter');
    setViewMode(view);
  };

  return (
    <section className="eclipse-replay jupiter-telescope" aria-labelledby="telescope-title">
      <header className="replay-header">
        <h1 id="telescope-title">Jupiter through a telescope</h1>
        <div className="comparison-switches">
          <button type="button" className="subtle-button" onClick={() => openInstant('observer-sky')}>Open instant in Sky</button>
          <button type="button" className="subtle-button" onClick={() => openInstant('solar-system')}>Open instant in Orbit</button>
        </div>
      </header>
      <div className="telescope-scene">
        <svg viewBox="-360 -117 720 234" role="img" aria-label="Apparent positions of Jupiter and its Galilean moons">
          <defs>
            <radialGradient id="telescope-jupiter"><stop stopColor="#edd1a7" /><stop offset="1" stopColor="#86604c" /></radialGradient>
            <clipPath id="telescope-jupiter-clip"><circle r="1" /></clipPath>
          </defs>
          <g transform={`rotate(${-sky.roll * 180 / Math.PI}) scale(${sky.diskRadius * scale} ${sky.diskHeight * scale})`} clipPath="url(#telescope-jupiter-clip)">
            <circle r="1" fill="url(#telescope-jupiter)" />
            <path d="M-1 -.54 H1 M-1 -.17 H1 M-1 .31 H1 M-1 .67 H1" fill="none" stroke="#a46348" strokeWidth=".15" opacity=".8" />
            <path d="M-1 -.34 H1 M-1 .08 H1 M-1 .5 H1" fill="none" stroke="#f6dbac" strokeWidth=".1" opacity=".75" />
          </g>
          {sky.moons.map((moon) => (
            moon.shadow && <circle key={moon.id} cx={-moon.shadow.east * scale} cy={-moon.shadow.north * scale} r={Math.max(1.3, moon.angularRadius * scale)} fill="#090a0d" />
          ))}
          {sky.moons.filter((moon) => !moon.occultation).map((moon) => (
            <g key={moon.id} transform={`translate(${-moon.east * scale} ${-moon.north * scale})`}>
              <circle r={Math.max(2.2, moon.angularRadius * scale)} fill={moon.color} />
              <text y={moon.id === 'europa' || moon.id === 'callisto' ? 17 : -8} textAnchor="middle" fill={moon.color} fontSize="10" paintOrder="stroke" stroke="#060e1e" strokeWidth="3">{moon.name}</text>
            </g>
          ))}
        </svg>
        <div className="telescope-caption"><span>Celestial north is up · east is left</span><span>Jupiter diameter {(sky.diskRadius * 2).toFixed(1)}″</span></div>
      </div>
      <div className="telescope-controls">
        <label className="field-label">Field of view · {field}′
          <input type="range" min="1" max="24" value={field} onChange={(event) => setField(Number(event.target.value))} aria-label="Telescope field of view" />
        </label>
        <label className="field-label">Viewing instant · {format(stamp, zone)}
          <input type="range" min={start} max={start + 48 * hour} step={60_000} value={stamp} onChange={(event) => setStamp(Number(event.target.value))} aria-label="Viewing instant" />
        </label>
      </div>
      <div className="telescope-events">
        <div className="telescope-caption"><h2>Moon events · 48 hours</h2><span>{format(start, zone)}</span></div>
        {visibility && <p className="source-note">Jupiter altitude {visibility.altitude.toFixed(1)}°. {visibility.suitable ? 'Above 10° after civil twilight.' : 'Outside the suggested viewing window.'}</p>}
        <ol>
          {events.map((event) => {
            const local = observerLocation ? jupiterVisibility(new Date(event.timestamp), observerLocation) : null;
            return <li key={`${event.moon}-${event.kind}-${event.timestamp}`}>
              <button type="button" className="subtle-button" aria-pressed={event.timestamp === stamp} onClick={() => setStamp(event.timestamp)}>
                <span>{event.moon} · {kindLabels[event.kind]} {event.begins ? 'begins' : 'ends'}</span>
                <time dateTime={new Date(event.timestamp).toISOString()}>{format(event.timestamp, zone)}</time>
                {local?.suitable && <span className="telescope-visible">Local viewing window</span>}
              </button>
            </li>;
          })}
        </ol>
        <div className="tonight-navigation">
          <button type="button" className="subtle-button" onClick={() => selectWindow(-48 * hour)}>Previous 48 hours</button>
          <button type="button" className="subtle-button" onClick={() => selectWindow(48 * hour)}>Next 48 hours</button>
        </div>
        <p className="source-note">Moon positions use light-time-corrected Jupiter and geocentric Galilean positions. Event times estimate center crossings. Shadow and marker sizes are simplified.</p>
        <a className="source-note" href="https://ssd.jpl.nasa.gov/sats/orbits.html" target="_blank" rel="noreferrer">JPL satellite ephemerides ↗</a>
      </div>
      <ShareExperience timestamp={stamp} />
    </section>
  );
};
