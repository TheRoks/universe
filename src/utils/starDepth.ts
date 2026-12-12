import { MathUtils, Vector3 } from 'three';
import { bigDipper, type ParallaxStar } from '../data/starParallax';

const lightYearsPerParsec = 3.2615638;

export const starDistance = (star: ParallaxStar) => {
  const scale = 1000 * lightYearsPerParsec;
  return {
    distance: scale / star.parallax,
    low: scale / (star.parallax + star.error),
    high: scale / (star.parallax - star.error),
  };
};

export const starDirection = (star: ParallaxStar) => {
  const ra = MathUtils.degToRad(star.ra);
  const dec = MathUtils.degToRad(star.dec);
  return new Vector3(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec));
};

const forward = bigDipper.reduce((sum, star) => sum.add(starDirection(star)), new Vector3()).normalize();
const east = new Vector3(0, 0, 1).cross(forward).normalize();
const north = forward.clone().cross(east);

export type StellarView = 'pattern' | 'depth' | 'nearby';

export const stellarPosition = (star: ParallaxStar, view: StellarView) => {
  const distance = view === 'pattern' ? 100 : starDistance(star).distance;
  const direction = starDirection(star);
  if (view === 'nearby') return new Vector3(direction.x, direction.z, -direction.y).multiplyScalar(distance);
  return new Vector3(-direction.dot(east) * distance, direction.dot(north) * distance, 100 - direction.dot(forward) * distance);
};
