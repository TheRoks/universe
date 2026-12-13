import { Body, HelioVector } from 'astronomy-engine';
import { MathUtils, Quaternion, Vector3 } from 'three';
import { mapDirection, setPlanetOrientation } from './planetOrientation';

export type TerrainPoint = readonly [number, number];

export interface TerrainGrid {
  columns: number;
  rows: number;
  west: number;
  north: number;
  spacing: number;
  radiusKm: number;
}

export const terrainCenter = (grid: TerrainGrid) => ({
  latitude: grid.north - (grid.rows - 1) * grid.spacing / 2,
  longitude: grid.west + (grid.columns - 1) * grid.spacing / 2,
});

export const terrainDimensions = (grid: TerrainGrid) => {
  const { latitude } = terrainCenter(grid);
  const kilometersPerDegree = grid.radiusKm * Math.PI / 180;
  return {
    width: (grid.columns - 1) * grid.spacing * kilometersPerDegree * Math.cos(MathUtils.degToRad(latitude)),
    depth: (grid.rows - 1) * grid.spacing * kilometersPerDegree,
  };
};

export const readTerrainHeights = (buffer: ArrayBuffer, grid: TerrainGrid, unitsPerKilometer: number) => {
  const count = grid.columns * grid.rows;
  if (buffer.byteLength !== count * 2) throw new Error('Unexpected terrain height data size');
  const view = new DataView(buffer);
  return Float32Array.from({ length: count }, (_, index) => view.getInt16(index * 2, true) / unitsPerKilometer);
};

export const terrainExtrema = (heights: Float32Array) => {
  let min = Infinity;
  let max = -Infinity;
  let summit = 0;
  heights.forEach((value, index) => {
    min = Math.min(min, value);
    if (value > max) {
      max = value;
      summit = index;
    }
  });
  return { min, max, summit };
};

export const sampleTerrainHeight = (grid: TerrainGrid, heights: Float32Array, point: TerrainPoint) => {
  const x = MathUtils.clamp(point[0], 0, 1) * (grid.columns - 1);
  const y = MathUtils.clamp(point[1], 0, 1) * (grid.rows - 1);
  const left = Math.floor(x);
  const top = Math.floor(y);
  const right = Math.min(left + 1, grid.columns - 1);
  const bottom = Math.min(top + 1, grid.rows - 1);
  const upper = MathUtils.lerp(heights[top * grid.columns + left], heights[top * grid.columns + right], x - left);
  const lower = MathUtils.lerp(heights[bottom * grid.columns + left], heights[bottom * grid.columns + right], x - left);
  return MathUtils.lerp(upper, lower, y - top);
};

export const terrainProfile = (grid: TerrainGrid, heights: Float32Array, from: TerrainPoint, to: TerrainPoint, samples = 97) => {
  const { width, depth } = terrainDimensions(grid);
  const distance = Math.hypot((to[0] - from[0]) * width, (to[1] - from[1]) * depth);
  const points = Array.from({ length: samples }, (_, index) => {
    const t = index / (samples - 1);
    const point = [MathUtils.lerp(from[0], to[0], t), MathUtils.lerp(from[1], to[1], t)] as const;
    return { point, height: sampleTerrainHeight(grid, heights, point), distance: distance * t };
  });
  return { distance, points };
};

export const nearestProfileIndex = (grid: TerrainGrid, points: readonly { point: TerrainPoint }[], target: TerrainPoint) => {
  const { width, depth } = terrainDimensions(grid);
  let nearest = 0;
  let nearestDistance = Infinity;
  points.forEach(({ point }, index) => {
    const distance = ((point[0] - target[0]) * width) ** 2 + ((point[1] - target[1]) * depth) ** 2;
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  });
  return nearest;
};

export const terrainSun = (body: Body, date: Date, grid: TerrainGrid) => {
  const { latitude, longitude } = terrainCenter(grid);
  const quaternion = new Quaternion();
  setPlanetOrientation(body, date, quaternion);
  const up = mapDirection(latitude, longitude, new Vector3()).applyQuaternion(quaternion);
  const lon = MathUtils.degToRad(longitude);
  const east = new Vector3(-Math.sin(lon), 0, -Math.cos(lon)).applyQuaternion(quaternion);
  const north = up.clone().cross(east);
  const { x, y, z } = HelioVector(body, date);
  const sun = new Vector3(-x, -y, -z).normalize();
  return new Vector3(sun.dot(east), sun.dot(up), -sun.dot(north));
};
