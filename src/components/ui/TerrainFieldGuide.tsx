import { useMemo, useState } from 'react';
import { useTime } from '../../hooks/useTime';
import { olympus, olympusCaldera } from '../../utils/marsTerrain';
import { tycho } from '../../utils/lunarTerrain';
import { terrainDimensions, type TerrainPoint } from '../../utils/terrainGrid';
import { terrainContours } from '../../utils/terrainContours';
import { svgPoint } from '../../utils/svgPoint';

const tychoCenter = [(-11.36 - tycho.west) / ((tycho.columns - 1) * tycho.spacing), (tycho.north + 43.31) / ((tycho.rows - 1) * tycho.spacing)] as const;
const landmarks = {
  olympus: {
    name: 'Olympus Mons', grid: olympus, interval: 2, ruler: 200, landmark: olympusCaldera,
    label: 'Summit caldera', other: 'lunar-terrain', otherName: 'Tycho crater',
    geology: 'Six overlapping collapse pits form the summit caldera. The mapped complex spans about 65 × 80 km.',
    source: 'https://pubs.usgs.gov/publication/sim3470',
  },
  tycho: {
    name: 'Tycho crater', grid: tycho, interval: 1, ruler: 50, landmark: tychoCenter,
    label: 'Impact crater', other: 'mars-terrain', otherName: 'Olympus Mons',
    geology: 'Tycho and its surrounding ejecta blanket dominate the western part of the USGS Tycho Quadrangle map.',
    source: 'https://www.usgs.gov/data/geologic-map-tycho-quadrangle-moon',
  },
} as const;

export const TerrainFieldGuide = ({ site, timestamp, heights, from, to, active, onPick, showContours }: {
  site: keyof typeof landmarks;
  timestamp: number;
  heights: Float32Array;
  from: TerrainPoint;
  to: TerrainPoint;
  active: TerrainPoint;
  onPick: (point: TerrainPoint) => void;
  showContours: boolean;
}) => {
  const { setIsPlaying, setSimulationTime, setViewMode } = useTime();
  const [geology, setGeology] = useState(false);
  const landmark = landmarks[site];
  const { grid, interval, ruler } = landmark;
  const { width, depth } = terrainDimensions(grid);
  const mapWidth = 480;
  const mapDepth = mapWidth * depth / width;
  const plot = ([x, y]: TerrainPoint) => `${(x * mapWidth).toFixed(1)} ${(y * mapDepth).toFixed(1)}`;
  const [markX, markY] = [landmark.landmark[0] * mapWidth, landmark.landmark[1] * mapDepth];
  const rulerWidth = ruler / width * mapWidth;
  const contours = useMemo(() => showContours ? terrainContours(grid, heights, interval) : null, [grid, heights, interval, showContours]);

  return <section className="terrain-guide" aria-label={`${landmark.name} field guide`}>
    <div className="terrain-guide-header">
      <h2>{showContours ? 'Contour map' : 'Geology and scale'}</h2>
      <button type="button" className="subtle-button" onClick={() => {
        setIsPlaying(false);
        setSimulationTime(new Date(timestamp));
        setViewMode(landmark.other);
      }}>Open {landmark.otherName} at this instant</button>
    </div>
    {contours && <figure className="terrain-contour-map">
      <svg viewBox={`-12 -17 ${mapWidth + 24} ${mapDepth + 45}`} role="img" aria-label={`${landmark.name} contour map and elevation transect`}
        onClick={(event) => {
          const point = svgPoint(event);
          if (point && point.x >= 0 && point.x <= mapWidth && point.y >= 0 && point.y <= mapDepth) onPick([point.x / mapWidth, point.y / mapDepth]);
        }}>
        <rect width={mapWidth} height={mapDepth} fill="#0c172d" stroke="#34455e" />
        {contours.map(({ level, segments }) => <path key={level} data-elevation={level} d={segments.map(([a, b]) => `M${plot(a)}L${plot(b)}`).join('')}
          fill="none" stroke={level === 0 ? '#b1bac8' : level > 0 ? '#b38d65' : '#567eaa'} strokeWidth={level === 0 ? 1.4 : 0.8} />)}
        <path d={`M${plot(from)}L${plot(to)}`} fill="none" stroke="#89e7e5" strokeWidth="1.7" />
        <circle cx={active[0] * mapWidth} cy={active[1] * mapDepth} r="4" fill="#ffd794" />
        {(['A', 'B'] as const).map((label, index) => {
          const point = index === 0 ? from : to;
          return <text key={label} x={point[0] * mapWidth} y={point[1] * mapDepth - 5} textAnchor="middle">{label}</text>;
        })}
        {geology && <g><circle cx={markX} cy={markY} r="6" fill="none" stroke="#ffe2a2" strokeWidth="1.5" /><text x={markX + 9} y={markY - 5}>{landmark.label}</text></g>}
        <text x="4" y="-5">↑ North</text>
        <path d={`M4 ${mapDepth + 10}v-4h${rulerWidth}v4`} fill="none" stroke="#e9c18c" />
        <text x="4" y={mapDepth + 24}>{ruler} km</text>
      </svg>
      <figcaption className="source-note">Contours every {interval} km · {Math.round(width)} × {Math.round(depth)} km mapped. Select the map to inspect the transect.</figcaption>
    </figure>}
    <button className="subtle-button" type="button" aria-pressed={geology} onClick={() => setGeology(!geology)}>Geologic context</button>
    {geology && <p className="source-note">{landmark.geology} <a href={landmark.source} target="_blank" rel="noreferrer">Published USGS geologic map ↗</a></p>}
  </section>;
};
