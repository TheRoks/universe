interface ModelLegendProps {
  isTrueScale: boolean;
}

export const ModelLegend = ({ isTrueScale }: ModelLegendProps) => (
  <details style={{
    marginTop: '4px',
    paddingTop: '8px',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    fontSize: '0.8em',
    color: '#ccc'
  }}>
    <summary style={{ cursor: 'pointer', color: '#ddd' }}>
      Model and scale notes
    </summary>
    <ul style={{ margin: '8px 0 0', paddingLeft: '20px', lineHeight: 1.45 }}>
      <li>
        {isTrueScale
          ? 'Sun, planet, dwarf-planet, and moon radii use the same AU-to-scene scale as planetary positions.'
          : 'Body radii are enlarged for visibility; select physical body radii to use the same scale as planetary positions.'}
      </li>
      <li>Moon orbit distances are enlarged 50×. Several configured moon paths are circular and flat.</li>
      <li>The constellation backdrop uses fixed star coordinates around the heliocentric scene; use Observer sky for location-aware horizontal coordinates.</li>
      <li>Ceres and Eris use illustrative circular orbits based on configured average distance and period.</li>
      <li>Pluto uses an Astronomy Engine position model. Spacecraft and Halley markers are enlarged; their static JPL Horizons sample paths are linearly interpolated only within each published data window.</li>
      <li>The asteroid belt is an illustrative field; its instances rotate together.</li>
      <li>Ring dimensions, atmospheres, and some textures are visual approximations.</li>
    </ul>
  </details>
);
