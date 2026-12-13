import { useState } from 'react';
import { eclipsePreview } from '../../data/eclipsePreview';
import { voyager2NeptuneFlyby } from '../../data/missions';
import { surfaceMaps } from '../../data/surfaces';

const voyagerLink = new URLSearchParams({ view: 'light-travel', signal: 'voyager2', date: voyager2NeptuneFlyby });
const mapPoint = (latitude: number, longitude: number) => [(longitude + 180) * 2, (90 - latitude) * 2];
const shadowPath = eclipsePreview.map(([, latitude, longitude]) => mapPoint(latitude, longitude).join(',')).join(' ');

export const FeaturedScenes = ({ onDismiss }: { onDismiss: () => void }) => {
  const [index, setIndex] = useState(19);
  const [clock, latitude, longitude] = eclipsePreview[index];
  const [x, y] = mapPoint(latitude, longitude);
  const replayLink = new URLSearchParams({ view: 'eclipse-replay', date: `2027-08-02T${clock}:00Z`, play: '0' });

  return (
    <section className="featured-scenes" aria-labelledby="featured-scenes-title">
      <div className="featured-eclipse-copy">
        <p className="eyebrow">2 August 2027 · Total solar eclipse</p>
        <h1 id="featured-scenes-title">Follow the Moon’s shadow</h1>
        <p>Drag through the eclipse, then see the same instant from space or from the ground.</p>
        <a className="featured-primary" href={`?${replayLink}`}>Open eclipse replay <span aria-hidden="true">↗</span></a>
        <nav className="featured-shortcuts" aria-label="Explore another view">
          <button type="button" className="subtle-button" onClick={onDismiss}>Free orbit</button>
          <a href="?view=sky&live=1">Tonight from here</a>
          <a href="?view=orbit&live=1&body=earth">Earth now</a>
          <a href={`?${voyagerLink}`}>Voyager’s signal</a>
        </nav>
      </div>
      <figure className="featured-eclipse-figure">
        <svg viewBox="245 67 310 160" role="img" aria-label="Map showing the Moon’s shadow track across Earth">
          <defs>
            <radialGradient id="featured-shadow">
              <stop stopColor="#060912" stopOpacity="0.98" />
              <stop offset="0.48" stopColor="#060912" stopOpacity="0.85" />
              <stop offset="1" stopColor="#060912" stopOpacity="0" />
            </radialGradient>
          </defs>
          <image href={surfaceMaps.earth} width="720" height="360" />
          <rect x="245" y="67" width="310" height="160" fill="#030711" opacity=".30" />
          <polyline points={shadowPath} stroke="#f3bb75" strokeWidth="1.15" strokeDasharray="3 2" fill="none" />
          <circle cx={x} cy={y} r="18" fill="url(#featured-shadow)" />
          <circle cx={x} cy={y} r="3" stroke="#fff0c1" strokeWidth="1.1" fill="none" />
        </svg>
        <figcaption className="featured-eclipse-scrub">
          <label htmlFor="featured-eclipse-time">Shadow position <time dateTime={`2027-08-02T${clock}:00Z`}>{clock} UTC</time></label>
          <input id="featured-eclipse-time" type="range" min={0} max={eclipsePreview.length - 1} value={index}
            aria-valuetext={`${clock} UTC`} onChange={(event) => setIndex(Number(event.target.value))} />
        </figcaption>
      </figure>
    </section>
  );
};
