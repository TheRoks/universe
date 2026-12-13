import { Body, Equator, GeoVector, Horizon, Observer, SearchGlobalSolarEclipse, SearchLocalSolarEclipse } from 'astronomy-engine';
import { MathUtils, Quaternion, Vector3 } from 'three';
import { defaultEclipseEdition, type EclipseEdition } from '../data/eclipseEvents';
import type { ObserverLocation } from '../hooks/useTime';
import { mapCoordinates, setPlanetOrientation } from './planetOrientation';

export const getGlobalReplayEclipse = (edition: EclipseEdition = defaultEclipseEdition) => SearchGlobalSolarEclipse(new Date(edition.start - 86_400_000));

export const getLocalReplayEclipse = (location: ObserverLocation, edition: EclipseEdition = defaultEclipseEdition) => {
  const local = SearchLocalSolarEclipse(new Date(edition.start - 86_400_000), new Observer(location.latitude, location.longitude, 0));
  const peak = local.peak.time.date.getTime();
  return peak >= edition.start && peak <= edition.end ? local : null;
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


export const eclipseObscuration = ({ x, y, sunRadius: sun, moonRadius: moon }: ReturnType<typeof getEclipseDisks>) => {
  const distance = Math.hypot(x, y);
  if (distance >= sun + moon) return 0;
  if (distance <= Math.abs(sun - moon)) return Math.min(1, (moon / sun) ** 2);
  const sunSector = Math.acos((distance ** 2 + sun ** 2 - moon ** 2) / (2 * distance * sun));
  const moonSector = Math.acos((distance ** 2 + moon ** 2 - sun ** 2) / (2 * distance * moon));
  return (sun ** 2 * (sunSector - Math.sin(2 * sunSector) / 2) + moon ** 2 * (moonSector - Math.sin(2 * moonSector) / 2)) / (Math.PI * sun ** 2);
};
