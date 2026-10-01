import { Euler, Quaternion, Vector3 } from 'three';

const DEGREES_TO_RADIANS = Math.PI / 180;
const SCREEN_FORWARD = new Vector3(0, 0, -1);
const WORLD_UP = new Vector3(0, 1, 0);
const DEVICE_TO_CAMERA = new Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2);

export interface DeviceOrientationSample {
  alpha: number;
  beta: number;
  gamma: number;
  screenAngle: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  visible: boolean;
}

export type SkyDirection = readonly [east: number, up: number, south: number];

/** Map W3C device-orientation Euler angles and display rotation to a camera pose. */
export const getDeviceCameraQuaternion = (sample: DeviceOrientationSample): Quaternion => {
  const euler = new Euler(
    sample.beta * DEGREES_TO_RADIANS,
    sample.alpha * DEGREES_TO_RADIANS,
    -sample.gamma * DEGREES_TO_RADIANS,
    'YXZ'
  );
  const screenRotation = new Quaternion().setFromAxisAngle(
    new Vector3(0, 0, 1),
    -sample.screenAngle * DEGREES_TO_RADIANS
  );
  return new Quaternion()
    .setFromEuler(euler)
    .multiply(DEVICE_TO_CAMERA)
    .multiply(screenRotation)
    .normalize();
};

/** Return a yaw correction that points the current camera ray toward true north. */
export const getNorthAlignmentCorrection = (cameraPose: Quaternion): number | null => {
  const forward = SCREEN_FORWARD.clone().applyQuaternion(cameraPose);
  if (Math.hypot(forward.x, forward.z) < 0.05) return null;
  return Math.atan2(forward.x, -forward.z);
};

export const applyHeadingCorrection = (cameraPose: Quaternion, correctionRadians: number): Quaternion =>
  new Quaternion().setFromAxisAngle(WORLD_UP, correctionRadians).multiply(cameraPose).normalize();

/** Convert horizontal coordinates to Three.js world axes: east, up, and south. */
export const getSkyDirection = (azimuth: number, altitude: number): SkyDirection => {
  const azimuthRadians = azimuth * DEGREES_TO_RADIANS;
  const altitudeRadians = altitude * DEGREES_TO_RADIANS;
  const horizontalDistance = Math.cos(altitudeRadians);
  return [
    Math.sin(azimuthRadians) * horizontalDistance,
    Math.sin(altitudeRadians),
    -Math.cos(azimuthRadians) * horizontalDistance
  ];
};

/** Project a world-space sky direction into a camera image with a horizontal field of view. */
export const createSkyProjector = (
  cameraPose: Quaternion,
  width: number,
  height: number,
  horizontalFieldOfView = 60
): ((direction: SkyDirection) => ProjectedPoint) => {
  const horizontalTangent = Math.tan(horizontalFieldOfView * DEGREES_TO_RADIANS / 2);
  const verticalTangent = horizontalTangent * height / width;
  const inverse = cameraPose.clone().invert();
  const { x, y, z, w } = inverse;
  const m00 = 1 - 2 * (y * y + z * z);
  const m01 = 2 * (x * y - z * w);
  const m02 = 2 * (x * z + y * w);
  const m10 = 2 * (x * y + z * w);
  const m11 = 1 - 2 * (x * x + z * z);
  const m12 = 2 * (y * z - x * w);
  const m20 = 2 * (x * z - y * w);
  const m21 = 2 * (y * z + x * w);
  const m22 = 1 - 2 * (x * x + y * y);

  return (direction) => {
    if (width <= 0 || height <= 0) return { x: 0, y: 0, visible: false };
    const [east, up, south] = direction;
    const localX = m00 * east + m01 * up + m02 * south;
    const localY = m10 * east + m11 * up + m12 * south;
    const localZ = m20 * east + m21 * up + m22 * south;
    const depth = -localZ;
    if (depth <= 0) return { x: 0, y: 0, visible: false };

    const normalizedX = localX / (depth * horizontalTangent);
    const normalizedY = localY / (depth * verticalTangent);
    return {
      x: (normalizedX + 1) * width / 2,
      y: (1 - normalizedY) * height / 2,
      visible: Math.abs(normalizedX) <= 1 && Math.abs(normalizedY) <= 1
    };
  };
};
