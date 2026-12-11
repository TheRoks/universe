import { MathUtils, Vector3 } from 'three';

// Earth-equatorial Cartesian axes, shared with Astronomy Engine's heliocentric vectors.
export const equatorialDirection = (raDegrees: number, decDegrees: number) => {
  const ra = MathUtils.degToRad(raDegrees);
  const dec = MathUtils.degToRad(decDegrees);
  const equatorial = Math.cos(dec);
  return new Vector3(equatorial * Math.cos(ra), equatorial * Math.sin(ra), Math.sin(dec));
};
