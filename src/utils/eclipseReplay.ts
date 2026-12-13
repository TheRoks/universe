import { Body, Equator, GeoVector, Horizon, Observer, SearchGlobalSolarEclipse, SearchLocalSolarEclipse } from 'astronomy-engine';
import { MathUtils, Quaternion, Vector3 } from 'three';
import type { ObserverLocation } from '../hooks/useTime';
import { mapCoordinates, setPlanetOrientation } from './planetOrientation';

export const eclipseStart = Date.UTC(2027, 7, 2, 7, 30);
export const eclipseEnd = Date.UTC(2027, 7, 2, 13);
export const eclipseSource = 'https://eclipse.gsfc.nasa.gov/SEbeselm/SEbeselm2001/SE2027Aug02Tbeselm.html';
export const eclipseLocations: readonly (ObserverLocation & { name: string })[] = [
  { name: 'Luxor', latitude: 25.6872, longitude: 32.6396, timeZone: 'Africa/Cairo' },
  { name: 'Gibraltar', latitude: 36.1408, longitude: -5.3536, timeZone: 'Europe/Gibraltar' },
  { name: 'Amsterdam', latitude: 52.3676, longitude: 4.9041, timeZone: 'Europe/Amsterdam' },
];

export const getGlobalReplayEclipse = () => SearchGlobalSolarEclipse(new Date(eclipseStart - 86_400_000));

export const getLocalReplayEclipse = (location: ObserverLocation) => {
  const local = SearchLocalSolarEclipse(new Date(eclipseStart - 86_400_000), new Observer(location.latitude, location.longitude, 0));
  return local.peak.time.date.getTime() <= eclipseEnd ? local : null;
};

const auKm = 149_597_870.7;
const earthRadiusKm = 6_371;
export const sunRadiusKm = 695_700;
export const moonRadiusKm = 1_737.4;
export const sunRadiusInEarthRadii = sunRadiusKm / earthRadiusKm;
export const moonRadiusInEarthRadii = moonRadiusKm / earthRadiusKm;

export const getEclipseVectors = (date: Date) => {
  const inverse = setEarthInverseOrientation(date);
  const localVector = (body: Body) => {
    const { x, y, z } = GeoVector(body, date, true);
    return new Vector3(x, y, z).applyQuaternion(inverse).multiplyScalar(auKm / earthRadiusKm);
  };
  return { sun: localVector(Body.Sun), moon: localVector(Body.Moon) };
};

const setEarthInverseOrientation = (date: Date) => {
  const orientation = new Quaternion();
  setPlanetOrientation(Body.Earth, date, orientation);
  return orientation.invert();
};

export const getShadowCenter = (sun: Vector3, moon: Vector3) => {
  const direction = new Vector3().subVectors(moon, sun).normalize();
  const projection = moon.dot(direction);
  const discriminant = projection * projection - moon.lengthSq() + 1;
  return discriminant >= 0 ? direction.multiplyScalar(-projection - Math.sqrt(discriminant)).add(moon) : null;
};

export const getShadowCoordinates = (date: Date) => {
  const { sun, moon } = getEclipseVectors(date);
  const shadow = getShadowCenter(sun, moon);
  return shadow && mapCoordinates(shadow);
};

export const getEclipseDisks = (date: Date, location: ObserverLocation) => {
  const observer = new Observer(location.latitude, location.longitude, 0);
  const sun = Equator(Body.Sun, date, observer, true, true);
  const moon = Equator(Body.Moon, date, observer, true, true);
  const raOffset = ((moon.ra - sun.ra + 36) % 24 - 12) * 15;
  const sunDirection = Horizon(date, observer, sun.ra, sun.dec);
  return {
    x: raOffset * Math.cos(MathUtils.degToRad(sun.dec)),
    y: moon.dec - sun.dec,
    moonRadius: MathUtils.radToDeg(Math.atan(moonRadiusKm / (moon.dist * auKm))),
    sunRadius: MathUtils.radToDeg(Math.atan(sunRadiusKm / (sun.dist * auKm))),
    sunAltitude: sunDirection.altitude,
  };
};
