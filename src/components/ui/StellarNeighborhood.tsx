import { ShareExperience } from './ShareExperience';
import { useState } from 'react';
import { bigDipper, gaiaSource, hipparcosSource, nearbyStars } from '../../data/starParallax';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { starDistance, type StellarView } from '../../utils/starDepth';
import { StellarCanvas } from '../3d/StellarCanvas';

const views = [
  { id: 'pattern', label: 'Earth view', instruction: 'See the seven stars as they appear from Earth.' },
  { id: 'depth', label: 'Measured depth', instruction: 'Drag to orbit the pattern. The dashed line marks the distance from the observer to the selected star.' },
  { id: 'nearby', label: 'Solar neighborhood', instruction: 'Drag to orbit the Sun and 48 nearby Gaia sources. Select a star to see its measurement.' },
] as const;
const distanceFormat = new Intl.NumberFormat('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const narrowRangeFormat = new Intl.NumberFormat('en', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

export const StellarNeighborhood = () => {
  const { setViewMode, viewOptions } = useTime();
  const shared = viewOptions?.view === 'stellar-neighborhood' ? viewOptions : undefined;
  const currentTime = useCurrentTime();
  const [view, setView] = useState<StellarView>(shared?.layout ?? 'pattern');
  const [dipperSelection, setDipperSelection] = useState(() => bigDipper.find(({ id }) => id === shared?.star)?.id ?? bigDipper[0].id);
  const [nearbySelection, setNearbySelection] = useState(() => nearbyStars.find(({ id }) => id === shared?.star)?.id ?? nearbyStars[0].id);
  const nearby = view === 'nearby';
  const stars = nearby ? nearbyStars : bigDipper;
  const selection = nearby ? nearbySelection : dipperSelection;
  const setSelection = nearby ? setNearbySelection : setDipperSelection;
  const star = stars.find(({ id }) => id === selection) ?? stars[0];
  const { distance, low, high } = starDistance(star);
  const rangeFormat = high - low < 0.02 ? narrowRangeFormat : distanceFormat;
  const lightDeparture = currentTime && new Date(currentTime.getTime() - distance * 365.25 * 86_400_000);
  const activeView = views.find(({ id }) => id === view);

  return (
    <section className="eclipse-replay stellar-neighborhood" aria-labelledby="stellar-title">
      <header className="replay-header">
        <div><p className="eyebrow">Measured starlight</p><h1 id="stellar-title">Stellar neighborhood</h1></div>
        <button type="button" className="subtle-button" onClick={() => setViewMode('solar-system')}>Return to Orbit</button>
        <button type="button" className="subtle-button" onClick={() => setViewMode('transit-explorer')}>Explore an exoplanet transit</button>
      </header>
      <div className="stellar-tabs" role="group" aria-label="Stellar view">
        {views.map(({ id, label }) => (
          <button key={id} type="button" className="subtle-button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>
        ))}
      </div>
      <p className="source-note">{activeView?.instruction}</p>
      <div className="stellar-layout">
        <div className="stellar-canvas" role="group" aria-label={activeView?.label}>
          <StellarCanvas key={view} stars={stars} view={view} selected={star.id} onSelect={setSelection} />
        </div>
        <div className="stellar-reading">
          <label className="field-label">Selected star
            <select value={star.id} onChange={(event) => setSelection(event.target.value)}>
              {stars.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <dl>
            <div><dt>Estimated distance</dt><dd>{distanceFormat.format(distance)} light-years</dd></div>
            <div><dt>Distance range (1σ parallax)</dt><dd>{rangeFormat.format(low)}–{rangeFormat.format(high)} light-years</dd></div>
            <div><dt>Measured parallax</dt><dd>{star.parallax.toFixed(2)} ± {star.error.toFixed(2)} mas</dd></div>
            {lightDeparture && <div><dt>Light left around</dt><dd>{lightDeparture.getUTCFullYear()}</dd></div>}
          </dl>
          <p className="source-note">{star.id} · {nearby ? 'Gaia DR3, epoch 2016.0' : 'Hipparcos new reduction, epoch 1991.25'}</p>
        </div>
      </div>
      <p className="source-note">The plot uses fixed catalog positions and schematic star markers. The light departure year uses the scene clock. The Gaia view shows a selected sample of sources within about 16 light-years.</p>
      <div className="stellar-sources">
        <a className="source-note" href={hipparcosSource} target="_blank" rel="noreferrer">Hipparcos new reduction ↗</a>
        <a className="source-note" href={gaiaSource} target="_blank" rel="noreferrer">ESA/Gaia/DPAC · Gaia DR3 ↗</a>
      </div>
      <ShareExperience options={{ view: 'stellar-neighborhood', layout: view, star: star.id }} />
    </section>
  );
};
