import { voyagerEncounter } from '../../utils/lightTravel';

const voyagerLink = new URLSearchParams({
  view: 'light-travel', signal: 'voyager2', date: new Date(voyagerEncounter).toISOString(),
});

export const FeaturedScenes = ({ onDismiss }: { onDismiss: () => void }) => (
  <section className="featured-scenes" aria-labelledby="featured-scenes-title">
    <div className="featured-heading">
      <h1 id="featured-scenes-title">Explore the Solar System</h1>
      <button type="button" className="subtle-button" onClick={onDismiss}>Free orbit</button>
    </div>
    <div className="featured-grid">
      <a className="featured-tile featured-earth" href="?view=orbit&live=1&body=earth">
        <strong>Earth now</strong><span>Follow daylight across the globe.</span>
      </a>
      <a className="featured-tile featured-sky" href="?view=sky&live=1">
        <strong>Tonight from here</strong><span>Find a target above your horizon.</span>
      </a>
      <a className="featured-tile featured-voyager" href={`?${voyagerLink}`}>
        <strong>Voyager’s signal</strong><span>Follow the Neptune flyby signal to Earth.</span>
      </a>
    </div>
  </section>
);
