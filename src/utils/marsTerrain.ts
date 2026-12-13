import { Body } from 'astronomy-engine';
import { readTerrainHeights, terrainExtrema, terrainProfile, terrainSun, type TerrainGrid, type TerrainPoint } from './terrainGrid';

export const olympus: TerrainGrid = {
  columns: 272,
  rows: 240,
  west: -143 + 1 / 32,
  north: 26 - 1 / 32,
  spacing: 1 / 16,
  radiusKm: 3396,
};

export const olympusCaldera: TerrainPoint = [
  (226.2 - 360 - olympus.west) / ((olympus.columns - 1) * olympus.spacing),
  (olympus.north - 18.65) / ((olympus.rows - 1) * olympus.spacing),
];

export const readMarsHeights = (buffer: ArrayBuffer) => readTerrainHeights(buffer, olympus, 1000);

export const olympusMeasurements = (heights: Float32Array) => {
  const { min, max, summit } = terrainExtrema(heights);
  const x = summit % olympus.columns;
  const y = Math.floor(summit / olympus.columns);
  return {
    min,
    max,
    summit: { height: max, point: [x / (olympus.columns - 1), y / (olympus.rows - 1)] as TerrainPoint },
    longitude: 360 + olympus.west + x * olympus.spacing,
    latitude: olympus.north - y * olympus.spacing,
  };
};

export const marsProfile = (heights: Float32Array, from: TerrainPoint, to: TerrainPoint) => terrainProfile(olympus, heights, from, to, olympus.columns);
export const olympusSun = (date: Date) => terrainSun(Body.Mars, date, olympus);
