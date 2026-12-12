export type VectorAu = readonly [number, number, number];

export interface TrajectorySample {
  date: string;
  positionAu: VectorAu;
}

export interface TrajectoryState {
  positionAu: VectorAu;
  velocityAuPerDay: VectorAu;
}

/**
 * Interpolate only inside the published sample window. The linear velocity is
 * an interval average, not a spacecraft navigation solution.
 */
export const getTrajectoryState = (
  samples: readonly TrajectorySample[],
  date: Date
): TrajectoryState | null => {
  if (samples.length < 2 || !Number.isFinite(date.getTime())) return null;

  const timestamp = date.getTime();
  const firstTime = Date.parse(samples[0].date);
  const lastTime = Date.parse(samples[samples.length - 1].date);
  if (timestamp < firstTime || timestamp > lastTime) return null;

  let low = 0;
  let high = samples.length - 1;
  while (low < high - 1) {
    const middle = Math.floor((low + high) / 2);
    if (Date.parse(samples[middle].date) <= timestamp) low = middle;
    else high = middle;
  }

  const start = samples[low];
  const finish = samples[Math.min(low + 1, samples.length - 1)];
  const startTime = Date.parse(start.date);
  const finishTime = Date.parse(finish.date);
  const durationDays = (finishTime - startTime) / 86_400_000;
  if (durationDays <= 0) return null;

  const fraction = Math.min(1, Math.max(0, (timestamp - startTime) / (finishTime - startTime)));
  const positionAu: VectorAu = [
    start.positionAu[0] + (finish.positionAu[0] - start.positionAu[0]) * fraction,
    start.positionAu[1] + (finish.positionAu[1] - start.positionAu[1]) * fraction,
    start.positionAu[2] + (finish.positionAu[2] - start.positionAu[2]) * fraction
  ];
  const velocityAuPerDay: VectorAu = [
    (finish.positionAu[0] - start.positionAu[0]) / durationDays,
    (finish.positionAu[1] - start.positionAu[1]) / durationDays,
    (finish.positionAu[2] - start.positionAu[2]) / durationDays
  ];

  return { positionAu, velocityAuPerDay };
};

// J2000 ecliptic vectors must be rotated onto the equator used by the Three.js scene.
const obliquity = 84381.406 / 3600 * Math.PI / 180;
const cosObliquity = Math.cos(obliquity);
const sinObliquity = Math.sin(obliquity);

export const toEquatorial = ([x, y, z]: VectorAu): [number, number, number] => [
  x,
  y * cosObliquity - z * sinObliquity,
  y * sinObliquity + z * cosObliquity,
];
