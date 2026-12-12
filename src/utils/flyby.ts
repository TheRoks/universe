import { Vector3 } from 'three';
import type { TrajectorySample } from './trajectory';
import { getTrajectoryState } from './trajectory';

const auKilometers = 149_597_870.7;
export const secondsPerLightAu = auKilometers / 299_792.458;

export const getFlybyOffset = (spacecraft: readonly TrajectorySample[], target: readonly TrajectorySample[], date: Date) => {
  const ship = getTrajectoryState(spacecraft, date);
  const body = getTrajectoryState(target, date);
  return ship && body ? new Vector3(...ship.positionAu).sub(new Vector3(...body.positionAu)).multiplyScalar(auKilometers) : null;
};

export const getFlybyProjection = (spacecraft: readonly TrajectorySample[], target: readonly TrajectorySample[], peak: number, radius: number) => {
  const start = Math.floor(peak / 60_000) * 60_000 - 2 * 3_600_000;
  const end = start + 4 * 3_600_000;
  const offset = (stamp: number) => getFlybyOffset(spacecraft, target, new Date(stamp)) ?? new Vector3();
  const along = offset(peak + 60_000).sub(offset(peak - 60_000)).normalize();
  const across = offset(peak);
  across.addScaledVector(along, -across.dot(along)).normalize();
  const samples = Array.from({ length: 49 }, (_, index) => offset(start + (end - start) * index / 48));
  const extentX = Math.max(radius, ...samples.map((sample) => Math.abs(sample.dot(along))));
  const extentY = Math.max(radius, ...samples.map((sample) => Math.abs(sample.dot(across))));
  const scale = Math.min(131 / extentX, 45 / extentY);
  const project = (point: Vector3) => ({ x: 148 + scale * point.dot(along), y: 58 - scale * point.dot(across) });
  return { start, end, samples: samples.map(project), project, radius: radius * scale };
};
