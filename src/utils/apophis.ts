import { apophisStart, apophisStep, apophisVectors } from '../data/apophisVectors';

export const earthMeanRadiusKm = 6_371;
export const geostationaryRadiusKm = 42_164;
export const apophisEnd = apophisStart + (apophisVectors.length - 1) * apophisStep;

type Axes = [number, number, number];
const axes = [0, 1, 2] as const;
const secondsPerStep = apophisStep / 1000;

export const apophisState = (time: number) => {
  const offset = (Math.min(apophisEnd, Math.max(time, apophisStart)) - apophisStart) / apophisStep;
  const index = Math.min(Math.floor(offset), apophisVectors.length - 2);
  const fraction = offset - index;
  const squared = fraction * fraction;
  const cubed = squared * fraction;
  const from = apophisVectors[index];
  const to = apophisVectors[index + 1];

  const position = axes.map((axis) => (
    (2 * cubed - 3 * squared + 1) * from[axis] +
    (cubed - 2 * squared + fraction) * secondsPerStep * from[axis + 3] +
    (-2 * cubed + 3 * squared) * to[axis] +
    (cubed - squared) * secondsPerStep * to[axis + 3]
  )) as Axes;
  const velocity = axes.map((axis) => (
    (6 * squared - 6 * fraction) * (from[axis] - to[axis]) / secondsPerStep +
    (3 * squared - 4 * fraction + 1) * from[axis + 3] +
    (3 * squared - 2 * fraction) * to[axis + 3]
  )) as Axes;
  return { position, velocity, distance: Math.hypot(...position), speed: Math.hypot(...velocity) };
};

const findClosestApproach = () => {
  let before = apophisStart;
  let after = apophisEnd;
  while (after - before > 10) {
    const mid = Math.floor((before + after) / 2);
    const { position, velocity } = apophisState(mid);
    const radial = position[0] * velocity[0] + position[1] * velocity[1] + position[2] * velocity[2];
    if (radial > 0) after = mid;
    else before = mid;
  }
  return Math.round((before + after) / 2);
};

export const apophisClosest = findClosestApproach();

export const apophisTrack = (start: number, end: number, segments: number) => (
  Array.from({ length: segments + 1 }, (_, index) => {
    const time = start + (end - start) * index / segments;
    return { time, ...apophisState(time) };
  })
);

export const apophisStraightLine = (time: number): Axes => {
  const first = apophisVectors[0];
  const seconds = (time - apophisStart) / 1000;
  return [first[0] + first[3] * seconds, first[1] + first[4] * seconds, first[2] + first[5] * seconds];
};
