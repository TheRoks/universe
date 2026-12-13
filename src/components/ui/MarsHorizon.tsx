import { ShareExperience } from './ShareExperience';
import { useMemo, useState } from 'react';
import { MarsSkyCanvas } from '../3d/MarsSkyCanvas';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { curiosityImageSource, getCuriosityPhotoTime, getMarsSky } from '../../utils/marsSky';

const photo = getCuriosityPhotoTime();
const mastcamAspect = 1450 / 907;
const mastcamVerticalFov = 2 * Math.atan(Math.tan(10 * Math.PI / 180) / mastcamAspect) * 180 / Math.PI;
const calibrationSource = 'https://ntrs.nasa.gov/citations/20180001859';

const formatSolarClock = (hours: number) => {
  const minutes = Math.floor(hours * 60) % 1440;
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
};

export const MarsHorizon = () => {
  const date = useCurrentTime();
  return date ? <MarsSkyAt initialTime={date.getTime()} /> : null;
};

const MarsSkyAt = ({ initialTime }: { initialTime: number }) => {
  const { setFocusedBody, setSimulationTime, setViewMode, setIsPlaying } = useTime();
  const [stamp, setStamp] = useState(initialTime);
  const [heading, setHeading] = useState(270);
  const [elevation, setElevation] = useState(12);
  const [compare, setCompare] = useState(false);
  const [photoReveal, setPhotoReveal] = useState(55);
  const sky = useMemo(() => getMarsSky(stamp), [stamp]);
  const deltaAzimuth = ((sky.moon.azimuth - sky.earth.azimuth + 540) % 360 - 180) * Math.cos(sky.earth.altitude * Math.PI / 180);
  const deltaAltitude = sky.moon.altitude - sky.earth.altitude;
  const insetScale = 29 / Math.max(0.001, Math.hypot(deltaAzimuth, deltaAltitude));
  const choosePhoto = () => {
    const view = getMarsSky(photo);
    setStamp(photo);
    setHeading(Math.round(view.earth.azimuth + 1) % 360);
    setElevation(Math.round(view.earth.altitude - 1.5));
    setPhotoReveal(55);
    setCompare(true);
  };
  const showOrbit = () => {
    setIsPlaying(false);
    setSimulationTime(new Date(stamp));
    setFocusedBody('mars');
    setViewMode('solar-system');
  };

  return (
    <section className="eclipse-replay mars-horizon" aria-labelledby="mars-horizon-title">
      <header className="replay-header">
        <div><p className="eyebrow">Gale Crater · Mars</p><h1 id="mars-horizon-title">Earth from Mars</h1></div>
        <button type="button" className="subtle-button" onClick={showOrbit}>Open instant in Orbit</button>
      </header>
      <div className="mars-horizon-controls">
        <button type="button" className="subtle-button" onClick={choosePhoto}>Recreate Curiosity’s photo</button>
        {compare && <button type="button" className="subtle-button" onClick={() => setCompare(false)}>Return to free sky</button>}
        <label className="field-label">Scene time · UTC
          <input type="datetime-local" value={new Date(stamp).toISOString().slice(0, 19)} step="1" onChange={(event) => {
            const next = Date.parse(event.target.value + 'Z');
            if (Number.isFinite(next)) setStamp(next);
          }} />
        </label>
      </div>
      <div className={`mars-horizon-views${compare ? ' mars-horizon-comparison' : ''}`}>
        <figure>
          <div className={'mars-sky-scene' + (sky.sun.altitude > -10 ? ' mars-sky-light' : '')}>
            <MarsSkyCanvas key={compare ? 'camera' : 'wide'} sky={sky} heading={heading} elevation={elevation} verticalFov={compare ? mastcamVerticalFov : undefined} />
            {sky.earth.altitude >= 0 && sky.moon.altitude >= 0 && (
              <svg className="mars-pair-inset" viewBox="-45 -45 90 90" role="img" aria-label="Earth and Moon separation enlarged">
                <circle r="39" fill="#060d20d9" stroke="#7197b8" />
                <line x2={deltaAzimuth * insetScale} y2={-deltaAltitude * insetScale} stroke="#52758b" strokeDasharray="2 2" />
                <circle r="4" fill="#a8e7ff" />
                <circle cx={deltaAzimuth * insetScale} cy={-deltaAltitude * insetScale} r="2" fill="#f3e8fb" />
              </svg>
            )}
            {compare && <>
              <img className="curiosity-reveal-photo" src={import.meta.env.BASE_URL + 'textures/curiosity-earth-pia17936.webp'}
                aria-hidden={photoReveal === 0} alt="Curiosity’s wide view of the Martian horizon with Earth as a small bright dot"
                style={{ clipPath: `inset(0 0 0 ${100 - photoReveal}%)` }} />
              {photoReveal > 0 && photoReveal < 100 && <div className="curiosity-reveal-divider" style={{ left: `${100 - photoReveal}%` }} />}
              {photoReveal < 100 && <span className="curiosity-reveal-model">Modeled sky</span>}
              {photoReveal > 0 && <span className="curiosity-reveal-observed">Curiosity · PIA17936</span>}
            </>}
          </div>
          {compare && <label className="field-label curiosity-reveal-control">Reveal archived photo · {photoReveal}%
            <input aria-label="Reveal archived photo" type="range" min="0" max="100" value={photoReveal}
              onChange={(event) => setPhotoReveal(Number(event.target.value))} />
          </label>}
          <figcaption>Heading {heading}° · Elevation {elevation}° · Illustrative skyline</figcaption>
        </figure>
      </div>
      <div className="mars-horizon-controls">
        <label className="field-label">Heading
          <input aria-label="Mars sky heading" type="range" min="0" max="359" value={heading} onChange={(event) => setHeading(Number(event.target.value))} />
        </label>
        <label className="field-label">Elevation
          <input aria-label="Mars sky elevation" type="range" min="-10" max="85" value={elevation} onChange={(event) => setElevation(Number(event.target.value))} />
        </label>
        <button type="button" className="subtle-button" onClick={() => {
          setHeading(Math.round(sky.earth.azimuth) % 360);
          setElevation(Math.min(85, Math.max(-10, Math.round(sky.earth.altitude))));
        }}>Aim toward Earth</button>
      </div>
      <dl className="mars-sky-data">
        <div><dt>Local apparent solar time</dt><dd>{formatSolarClock(sky.solarHour)}</dd></div>
        <div><dt>Earth altitude</dt><dd>{sky.earth.altitude.toFixed(2)}°</dd></div>
        <div><dt>Moon altitude</dt><dd>{sky.moon.altitude.toFixed(2)}°</dd></div>
        <div><dt>Earth–Moon separation</dt><dd>{(sky.separationDegrees * 60).toFixed(2)}′</dd></div>
        <div><dt>Earth light delay</dt><dd>{Math.floor(sky.earth.lightSeconds / 60)}m {Math.floor(sky.earth.lightSeconds % 60)}s</dd></div>
      </dl>
      {compare && <section className="curiosity-capture" aria-label="Curiosity observation metadata">
        <dl className="mars-sky-data">
          <div><dt>Capture</dt><dd>31 Jan 2014 · Sol 529</dd></div>
          <div><dt>Instrument</dt><dd>Curiosity Mastcam M-34</dd></div>
          <div><dt>Nominal camera field</dt><dd>20° × 15°</dd></div>
          <div><dt>Published Mars–Earth distance</dt><dd>~160 million km</dd></div>
        </dl>
        <p className="source-note">The reconstructed time uses the reported capture about 80 minutes after sunset and approximate Gale Crater landing coordinates. The model uses a 20° horizontal view with estimated framing, an illustrative skyline, and enlarged target markers.</p>
        <div className="stellar-sources">
          <a className="source-note" href={curiosityImageSource} target="_blank" rel="noreferrer">Original image and annotations · NASA/JPL-Caltech/MSSS/TAMU ↗</a>
          <a className="source-note" href={calibrationSource} target="_blank" rel="noreferrer">Mastcam instrument calibration · NASA ↗</a>
        </div>
      </section>}
      <ShareExperience timestamp={stamp} />
    </section>
  );
};
