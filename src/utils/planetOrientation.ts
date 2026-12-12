import { Body, Observer, ObserverVector, RotationAxis } from 'astronomy-engine';
import { MathUtils, Matrix4, Vector3 } from 'three';
import type { Quaternion } from 'three';

const greenwich = new Observer(0, 0, 0);
const north = new Vector3();
const mapCenter = new Vector3();
const west = new Vector3();
const basis = new Matrix4();

export const setPlanetOrientation = (
  body: Body,
  date: Date,
  orientation: Quaternion,
  textureCenterLongitude = 0,
) => {
  const axis = RotationAxis(body, date);
  north.set(axis.north.x, axis.north.y, axis.north.z);

  if (body === Body.Earth) {
    // Greenwich rotates with apparent sidereal time in Earth's precessing equator.
    const prime = ObserverVector(date, greenwich, false);
    mapCenter.set(prime.x, prime.y, prime.z).normalize();
    mapCenter.applyAxisAngle(north, MathUtils.degToRad(textureCenterLongitude));
  } else {
    // The IAU rotation angle is measured eastward from the ascending node of the body equator.
    const rightAscension = MathUtils.degToRad(axis.ra * 15);
    const spin = MathUtils.degToRad((axis.spin + textureCenterLongitude) % 360);
    mapCenter.set(-Math.sin(rightAscension), Math.cos(rightAscension), 0).applyAxisAngle(north, spin);
  }

  // On a Three.js sphere, the map center lies along +X, the top is +Y, and east is −Z.
  west.crossVectors(mapCenter, north).normalize();
  mapCenter.crossVectors(north, west);
  orientation.setFromRotationMatrix(basis.makeBasis(mapCenter, north, west));
};

export const mapDirection = (latitude: number, longitude: number, direction: Vector3) => {
  const lat = MathUtils.degToRad(latitude);
  const lon = MathUtils.degToRad(longitude);
  return direction.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
};

export const mapCoordinates = (direction: Vector3) => ({
  latitude: MathUtils.radToDeg(Math.atan2(direction.y, Math.hypot(direction.x, direction.z))),
  longitude: MathUtils.radToDeg(Math.atan2(-direction.z, direction.x)),
});
