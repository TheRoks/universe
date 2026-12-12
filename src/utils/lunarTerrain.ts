import { Body, HelioVector } from 'astronomy-engine';
import { MathUtils, Quaternion, Vector3 } from 'three';
import { mapDirection, setPlanetOrientation } from './planetOrientation';

export const tycho = {
  columns: 160,
  rows: 152,
  west: -16.5 + 1 / 32,
  north: -38.5 - 1 / 32,
  spacing: 1 / 16,
};

const latitude = tycho.north - (tycho.rows - 1) * tycho.spacing / 2;
const longitude = tycho.west + (tycho.columns - 1) * tycho.spacing / 2;
const kilometersPerDegree = 1737.4 * Math.PI / 180;
export const terrainWidth = (tycho.columns - 1) * tycho.spacing * kilometersPerDegree * Math.cos(MathUtils.degToRad(latitude));
export const terrainDepth = (tycho.rows - 1) * tycho.spacing * kilometersPerDegree;
export type TerrainPoint = readonly [number, number];

export const readLunarHeights = (buffer: ArrayBuffer) => {
  const count = tycho.columns * tycho.rows;
  if (buffer.byteLength !== count * 2) throw new Error('Unexpected lunar height data size');
  const view = new DataView(buffer);
  return Float32Array.from({ length: count }, (_, index) => view.getInt16(index * 2, true) / 2000);
};

export const sampleLunarHeight = (heights: Float32Array, point: TerrainPoint) => {
  const x = MathUtils.clamp(point[0], 0, 1) * (tycho.columns - 1);
  const y = MathUtils.clamp(point[1], 0, 1) * (tycho.rows - 1);
  const left = Math.floor(x);
  const top = Math.floor(y);
  const right = Math.min(left + 1, tycho.columns - 1);
  const bottom = Math.min(top + 1, tycho.rows - 1);
  const upper = MathUtils.lerp(heights[top * tycho.columns + left], heights[top * tycho.columns + right], x - left);
  const lower = MathUtils.lerp(heights[bottom * tycho.columns + left], heights[bottom * tycho.columns + right], x - left);
  return MathUtils.lerp(upper, lower, y - top);
};

export const lunarProfile = (heights: Float32Array, from: TerrainPoint, to: TerrainPoint) => {
  const distance = Math.hypot((to[0] - from[0]) * terrainWidth, (to[1] - from[1]) * terrainDepth);
  const points = Array.from({ length: 97 }, (_, index) => {
    const t = index / 96;
    const point = [MathUtils.lerp(from[0], to[0], t), MathUtils.lerp(from[1], to[1], t)] as const;
    return { point, height: sampleLunarHeight(heights, point), distance: distance * t };
  });
  return { distance, points };
};

export const lunarSun = (date: Date) => {
  const quaternion = new Quaternion();
  setPlanetOrientation(Body.Moon, date, quaternion);
  const up = mapDirection(latitude, longitude, new Vector3()).applyQuaternion(quaternion);
  const lon = MathUtils.degToRad(longitude);
  const east = new Vector3(-Math.sin(lon), 0, -Math.cos(lon)).applyQuaternion(quaternion);
  const north = up.clone().cross(east);
  const { x, y, z } = HelioVector(Body.Moon, date);
  const sun = new Vector3(-x, -y, -z).normalize();
  return new Vector3(sun.dot(east), sun.dot(up), -sun.dot(north));
};
