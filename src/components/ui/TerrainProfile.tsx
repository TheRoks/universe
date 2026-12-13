import { useId } from 'react';
import { svgPoint } from '../../utils/svgPoint';
import type { terrainProfile } from '../../utils/terrainGrid';

export const TerrainProfile = ({ profile, index, onInspect, label, reference, className = '' }: {
  profile: ReturnType<typeof terrainProfile>;
  index: number;
  onInspect: (index: number) => void;
  label: string;
  reference: string;
  className?: string;
}) => {
  const slider = useId();
  const end = profile.points.length - 1;
  const active = profile.points[index];
  const elevations = profile.points.map(({ height }) => height);
  const low = Math.min(...elevations);
  const high = Math.max(...elevations);
  const x = (sample: number) => 56 + 565 * sample / end;
  const y = (height: number) => 79 - (height - low) * 62 / Math.max(0.1, high - low);
  const path = profile.points.map(({ height }, sample) => `${sample === 0 ? 'M' : 'L'} ${x(sample)} ${y(height)}`).join(' ');
  const description = `${active.distance.toFixed(1)} km from A · ${active.height.toFixed(2)} km elevation`;

  return (
    <figure className={`lunar-profile ${className}`}>
      <svg viewBox="0 0 640 100" role="img" aria-label={label} onPointerMove={(event) => {
        if (event.pointerType === 'touch') return;
        const point = svgPoint(event);
        if (point) onInspect(Math.round(Math.min(end, Math.max(0, (point.x - 56) * end / 565))));
      }}>
        {[...new Set([high, 0 > low && 0 < high ? 0 : low, low])].map((height) => (
          <g key={height}>
            <line x1="56" x2="621" y1={y(height)} y2={y(height)} stroke={height === 0 ? '#7589a0' : '#304958'} />
            <text x="50" y={y(height) + 4} textAnchor="end">{height.toFixed(1)} km</text>
          </g>
        ))}
        <path d={path} fill="none" stroke="#83e9df" strokeWidth="2" />
        <line x1={x(index)} x2={x(index)} y1="10" y2="86" stroke="#f6cc89" strokeDasharray="3 3" />
        <circle cx={x(index)} cy={y(active.height)} r="4" fill="#ffe29a" />
        <text x="56" y="95">A</text><text x="621" y="95" textAnchor="end">B</text>
      </svg>
      <label className="field-label terrain-profile-scrub" htmlFor={slider}>Inspect elevation profile <output htmlFor={slider}>{description}</output></label>
      <input id={slider} type="range" min={0} max={end} value={index} aria-valuetext={description} onChange={(event) => onInspect(Number(event.target.value))} />
      <figcaption>{profile.distance.toFixed(0)} km across · {low.toFixed(1)} to {high.toFixed(1)} km elevation. {reference}</figcaption>
    </figure>
  );
};
