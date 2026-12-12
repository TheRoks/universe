import { useMemo, useState } from 'react';
import { useTime } from '../../hooks/useTime';
import { comparisonDate, daylightHours, dayMs, venusAppearance } from '../../utils/timeComparisons';
import { observerCities, formatDuration } from '../../utils/earthDaylight';

const x = (fraction: number) => 32 + fraction * 258;
const y = (fraction: number) => 112 - fraction * 99;
const venusDisk = (phase: number) => {
  const arc = Array.from({ length: 41 }, (_, index) => {
    const height = -1 + index / 20;
    return { height, width: Math.sqrt(Math.max(0, 1 - height * height)) };
  });
  const point = (width: number, height: number) => `${(width * 23).toFixed(2)},${(height * 23).toFixed(2)}`;
  return `M ${arc.map(({ width, height }) => point(width, height)).join(' L ')} L ${arc.reverse().map(({ width, height }) => point((1 - 2 * phase) * width, height)).join(' L ')} Z`;
};

export const TimeComparison = ({ body, date }: { body: 'earth' | 'venus'; date: Date }) => {
  const { observerLocation, setObserverLocation, setSimulationTime, setIsPlaying, venusEarthView, setVenusEarthView, isLive } = useTime();
  const [venusMetric, setVenusMetric] = useState<'phase' | 'diameter'>('phase');
  const isEarth = body === 'earth';
  const site = observerLocation ?? observerCities[0];
  const latitude = site.latitude;
  const year = date.getUTCFullYear();
  const start = Date.UTC(year, 0, 1);
  const days = Math.round((Date.UTC(year + 1, 0, 1) - start) / dayMs);
  const dateIndex = Math.floor((date.getTime() - start) / dayMs);
  const presetDates = isEarth ? [
    { label: '21 June', date: comparisonDate(date, 5, 21) },
    { label: '21 December', date: comparisonDate(date, 11, 21) },
  ] : [];
  const title = isEarth ? 'Daylight through the year' : venusMetric === 'phase' ? 'Venus illuminated fraction' : 'Venus apparent diameter';
  const max = isEarth ? 24 : venusMetric === 'phase' ? 100 : 70;
  const unit = isEarth ? 'h' : venusMetric === 'phase' ? '%' : '″';

  const samples = useMemo(() => Array.from({ length: 54 }, (_, index) => {
    const sampledDate = new Date(start + (days - 1) * dayMs * index / 53 + dayMs / 2);
    if (isEarth) return daylightHours(sampledDate, latitude);
    const venus = venusAppearance(sampledDate);
    return venusMetric === 'phase' ? venus.phase * 100 : venus.angularDiameter;
  }), [days, isEarth, latitude, start, venusMetric]);
  const path = samples.map((value, index) => `${index ? 'L' : 'M'} ${x(index / (samples.length - 1)).toFixed(2)} ${y(value / max).toFixed(2)}`).join(' ');
  const venus = isEarth ? null : venusAppearance(date);
  const value = venus ? (venusMetric === 'phase' ? venus.phase * 100 : venus.angularDiameter) : daylightHours(date, latitude);
  const cursor = x(dateIndex / (days - 1));
  const selectDate = (pick: Date) => {
    setIsPlaying(false);
    if (isEarth && !observerLocation) setObserverLocation(site);
    if (!isEarth) setVenusEarthView(true);
    setSimulationTime(pick);
  };
  const selectDay = (index: number) => {
    const timeOfDay = date.getTime() - (start + dateIndex * dayMs);
    selectDate(new Date(start + index * dayMs + timeOfDay));
  };

  return (
    <details className="tool-disclosure inspector-disclosure time-comparison">
      <summary><span className="summary-icon" aria-hidden="true">⌁</span> Compare across time</summary>
      <section aria-label={title}>
        <div className="subsection-heading"><h3>{title}</h3><span>{year}</span></div>
        {isEarth ? (
          <div className="season-presets">
            {presetDates.map((preset) => (
              <button type="button" className="subtle-button" key={preset.label} onClick={() => selectDate(preset.date)}>
                <strong>{preset.label}</strong><span>{formatDuration(daylightHours(preset.date, latitude) * 3_600_000)} daylight</span>
              </button>
            ))}
          </div>
        ) : venus && (
          <>
            <div className="venus-appearance">
              <svg viewBox="-26 -26 52 52" role="img" aria-label="Illustrated Venus phase">
                <circle r="23" fill="#121727" stroke="#64748c" strokeWidth="0.65" />
                <path d={venusDisk(venus.phase)} fill="#f3d9a1" />
              </svg>
              <p><strong>{Math.round(venus.phase * 100)}% illuminated</strong><span>{venus.angularDiameter.toFixed(1)}″ apparent diameter</span></p>
            </div>
            <div className="comparison-switches" role="group" aria-label="Venus chart metric">
              <button type="button" className="subtle-button" aria-pressed={venusMetric === 'phase'} onClick={() => setVenusMetric('phase')}>Phase</button>
              <button type="button" className="subtle-button" aria-pressed={venusMetric === 'diameter'} onClick={() => setVenusMetric('diameter')}>Diameter</button>
              <button type="button" className="subtle-button" aria-pressed={venusEarthView} onClick={() => setVenusEarthView(!venusEarthView)}>View from Earth</button>
            </div>
          </>
        )}

        <svg className="time-comparison-chart" viewBox="0 0 296 134" role="img" aria-label={`${title} in ${year}`}>
          {[0, 0.5, 1].map((fraction) => <g key={fraction}><line x1="32" x2="290" y1={y(fraction)} y2={y(fraction)} stroke="#304058" /><text x="27" y={y(fraction) + 3} textAnchor="end">{max * fraction}{unit}</text></g>)}
          <path d={path} fill="none" stroke="#8ae5ed" strokeWidth="2" />
          <line x1={cursor} x2={cursor} y1="13" y2="112" stroke="#deb884" strokeDasharray="3 3" />
          <circle cx={cursor} cy={y(value / max)} r="3" fill="#ffe0a6" />
          {['Jan', 'Apr', 'Jul', 'Oct'].map((month, index) => <text key={month} x={x(index / 4)} y="127">{month}</text>)}
        </svg>
        <label className="field-label" htmlFor="compare-time">
          {date.toISOString().slice(0, 10)} · {value.toFixed(1)}{unit}
        </label>
        <input id="compare-time" aria-label="Compare date" type="range" min="0" max={days - 1} value={dateIndex}
          aria-valuetext={date.toISOString().slice(0, 10)} onChange={(event) => selectDay(Number(event.target.value))} />
        {isEarth && <p className="source-note">Estimated daylight at {site.name ?? `${Math.abs(latitude).toFixed(2)}° ${latitude < 0 ? 'S' : 'N'}`}. Both dates keep {date.toISOString().slice(11, 16)} UTC{isLive ? ' and pause Live mode' : ''}.</p>}
      </section>
    </details>
  );
};
