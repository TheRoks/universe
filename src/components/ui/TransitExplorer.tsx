import { useState } from 'react';
import { svgPoint } from '../../utils/svgPoint';
import { fittedTransitFlux, transitFit, transitMidpointBtjd, transitPeriod, transitPoints, transitWindow } from '../../utils/transitCurve';

const x = (hours: number) => 53 + (hours + transitWindow) / (transitWindow * 2) * 544;
const y = (flux: number) => 28 + (1.002 - flux) * 12_500;
const curve = Array.from({ length: 193 }, (_, index) => {
  const hours = -transitWindow + index * transitWindow / 96;
  return `${index === 0 ? 'M' : 'L'} ${x(hours).toFixed(2)} ${y(fittedTransitFlux(hours)).toFixed(2)}`;
}).join(' ');
const timeDescription = (hours: number) => Math.abs(hours) < 0.005 ? 'Predicted mid-transit' : `${Math.abs(hours).toFixed(2)} h ${hours < 0 ? 'before' : 'after'} predicted midpoint`;

export const TransitExplorer = () => {
  const [hours, setHours] = useState(0);
  const [showErrors, setShowErrors] = useState(true);
  const nearest = transitPoints.reduce((best, point) => Math.abs(point.hours - hours) < Math.abs(best.hours - hours) ? point : best);
  const fitted = fittedTransitFlux(hours);
  const starRadius = 84;
  const planetRadius = Math.sqrt(transitFit.depth) * starRadius;
  const planetX = 180 + (hours - transitFit.center) / transitFit.halfWidth * (starRadius + planetRadius);

  return <section className="eclipse-replay transit-explorer" aria-labelledby="transit-title">
    <header className="replay-header"><div><p className="eyebrow">TESS photometry · WASP-18 b</p><h1 id="transit-title">Find a planet in a dip of light</h1></div></header>
    <dl className="mars-sky-data">
      <div><dt>Orbital period</dt><dd>{(transitPeriod * 24).toFixed(2)} h</dd></div>
      <div><dt>Fitted transit depth</dt><dd>{(transitFit.depth * 100).toFixed(2)}%</dd></div>
      <div><dt>Fitted duration</dt><dd>{(2 * transitFit.halfWidth).toFixed(2)} h</dd></div>
      <div><dt>Predicted midpoint</dt><dd>{transitMidpointBtjd.toFixed(5)} BTJD</dd></div>
    </dl>
    <div className="transit-layout">
      <figure className="transit-schematic">
        <svg viewBox="0 0 360 234" role="img" aria-label="Schematic of WASP-18 b moving across its host star">
          <defs><radialGradient id="transit-star"><stop stopColor="#fff5b4" /><stop offset="0.85" stopColor="#eda965" /><stop offset="1" stopColor="#d97855" /></radialGradient></defs>
          <circle cx="180" cy="112" r={starRadius} fill="url(#transit-star)" />
          <line x1="18" x2="342" y1="112" y2="112" stroke="#ffe2a2" strokeOpacity=".55" strokeDasharray="4 5" />
          <circle cx={planetX} cy="112" r={planetRadius} fill="#100c1b" stroke="#fff1c7" strokeWidth="1.2" />
          <text x="180" y="218" textAnchor="middle">{((1 - fitted) * 100).toFixed(2)}% modeled dimming</text>
        </svg>
        <figcaption>Illustrative central chord and radius ratio inferred from the fitted depth.</figcaption>
      </figure>
      <figure className="transit-lightcurve">
        <svg viewBox="0 0 625 244" role="img" aria-label="Actual TESS flux measurements, error bars and fitted transit curve" onClick={(event) => {
          const point = svgPoint(event);
          if (point && point.x >= x(-transitWindow) && point.x <= x(transitWindow)) setHours(Number(((point.x - 53) / 544 * transitWindow * 2 - transitWindow).toFixed(2)));
        }}>
          {[1, 0.996, 0.992, 0.988].map((flux) => <g key={flux}><line x1="53" x2="597" y1={y(flux)} y2={y(flux)} stroke="#34435d"/><text x="46" y={y(flux) + 4} textAnchor="end">{(flux * 100).toFixed(1)}%</text></g>)}
          {[-3, -2, -1, 0, 1, 2, 3].map((hour) => <text key={hour} x={x(hour)} y="220" textAnchor="middle">{hour > 0 ? '+' : ''}{hour} h</text>)}
          <path d={curve} stroke="#f7cb8d" strokeWidth="2.2" fill="none" />
          {transitPoints.map((point) => <g key={point.hours}>
            {showErrors && <line x1={x(point.hours)} x2={x(point.hours)} y1={y(point.flux + point.error)} y2={y(point.flux - point.error)} stroke="#82d6e0" strokeOpacity=".6" />}
            <circle cx={x(point.hours)} cy={y(point.flux)} r={point === nearest ? 4.5 : 2.8} fill="#86e2e8" />
          </g>)}
          <line x1={x(hours)} x2={x(hours)} y1="21" y2="200" stroke="#fff1c7" strokeOpacity=".85" strokeDasharray="4 5" />
        </svg>
        <figcaption><span className="transit-observed-key">TESS measurements</span><span className="transit-fit-key">Fitted model</span>
          <label><input type="checkbox" checked={showErrors} onChange={(event) => setShowErrors(event.target.checked)} /> Show uncertainty</label></figcaption>
      </figure>
    </div>
    <div className="transit-controls">
      <label className="field-label" htmlFor="transit-time">Transit time <strong>{timeDescription(hours)}</strong></label>
      <input id="transit-time" type="range" min={-transitWindow} max={transitWindow} step="0.01" value={hours} aria-valuetext={timeDescription(hours)} onChange={(event) => setHours(Number(event.target.value))} />
      <button type="button" className="subtle-button" onClick={() => setHours(0)}>Reset to midpoint</button>
      <p className="source-note">Nearest measured bin {(nearest.flux * 100).toFixed(3)}% ± {(nearest.error * 100).toFixed(3)}% of baseline · {nearest.count} TESS exposures</p>
    </div>
    <p className="source-note">One observed transit, grouped into ten-minute bins. Error bars use the larger of the propagated exposure errors and the standard error within the bin. The fitted trapezoid simplifies the stellar intensity profile.</p>
    <div className="stellar-sources">
      <a className="source-note" href="https://github.com/tessgi/JWST-ERS-Support/blob/597c8471cc1b547fd2322a0d50a968f667a81675/lightcurve_data/WASP-18_TESS_CorrectedLC.csv" target="_blank" rel="noreferrer">Corrected TESS light curve · NASA TESS GI Office ↗</a>
      <a className="source-note" href="https://exoplanetarchive.ipac.caltech.edu/overview/WASP-18b" target="_blank" rel="noreferrer">NASA Exoplanet Archive ↗</a>
      <a className="source-note" href={`${import.meta.env.BASE_URL}data/tess-gi-license.txt`} target="_blank" rel="noreferrer">TESS dataset license ↗</a>
    </div>
  </section>;
};
