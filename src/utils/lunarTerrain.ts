import { Body } from 'astronomy-engine';
import { readTerrainHeights, terrainProfile, terrainSun, type TerrainGrid, type TerrainPoint } from './terrainGrid';

export type { TerrainPoint } from './terrainGrid';

export const tycho: TerrainGrid = {
  columns: 160,
  rows: 152,
  west: -16.5 + 1 / 32,
  north: -38.5 - 1 / 32,
  spacing: 1 / 16,
  radiusKm: 1737.4,
};

export const readLunarHeights = (buffer: ArrayBuffer) => readTerrainHeights(buffer, tycho, 2000);
export const lunarProfile = (heights: Float32Array, from: TerrainPoint, to: TerrainPoint) => terrainProfile(tycho, heights, from, to);
export const lunarSun = (date: Date) => terrainSun(Body.Moon, date, tycho);
