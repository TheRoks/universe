import { solarScopeSource } from '../../data/surfaces';

interface ModelLegendProps {
  isTrueScale: boolean;
}

export const ModelLegend = ({ isTrueScale }: ModelLegendProps) => (
  <details className="tool-disclosure model-legend">
    <summary><span className="summary-icon" aria-hidden="true">ⓘ</span> Model and scale notes
    </summary>
    <ul>
      <li>
        {isTrueScale
          ? 'Sun, planet, dwarf-planet, and moon radii use the same AU-to-scene scale as planetary positions.'
          : 'Body radii are enlarged for visibility; select physical body radii to use the same scale as planetary positions.'}
      </li>
      <li>Moon orbit distances are enlarged 50×. Several configured moon paths are circular and flat.</li>
      <li>The plotted stars and constellation lines use fixed equatorial coordinates. The diffuse <a href={solarScopeSource} target="_blank" rel="noreferrer">Solar System Scope backdrop</a> is illustrative.</li>
      <li>Ceres and Eris use illustrative circular orbits based on configured average distance and period.</li>
      <li>Pluto uses an Astronomy Engine position model. Spacecraft and Halley markers are enlarged; their static JPL Horizons sample paths are linearly interpolated only within each published data window.</li>
      <li>The asteroid belt is an illustrative field; its instances rotate together.</li>
      <li>Ring dimensions, atmospheres, eclipse shadows, and some textures are visual approximations.</li>
    </ul>
  </details>
);
