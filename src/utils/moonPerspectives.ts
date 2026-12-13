import { Body, GeoVector, MoonPhase, Observer, ObserverVector, Rotation_HOR_EQJ, RotateVector, Vector } from 'astronomy-engine';
import { MathUtils, Matrix4, Quaternion, Vector3 } from 'three';
import type { ObserverLocation } from '../hooks/useTime';
import { auKilometers } from './astronomyUnits';
import { getHorizontalPosition } from './observerSky';
import { mapCoordinates, setPlanetOrientation } from './planetOrientation';

const lunarRadius = 1737.4;
const celestialNorth = new Vector3(0, 0, 1);
const textureNorth = new Vector3(0, 1, 0);
const vector = ({ x, y, z }: { x: number; y: number; z: number }) => new Vector3(x, y, z);

export type MoonAlignment = 'horizon' | 'celestial';

export const getMoonGeometry = (date: Date) => {
  const geoMoon = GeoVector(Body.Moon, date, true);
  const geocentric = vector(geoMoon);
  const sunlight = vector(GeoVector(Body.Sun, date, true)).sub(geocentric).normalize();
  const orientation = new Quaternion();
  setPlanetOrientation(Body.Moon, date, orientation);
  const subEarth = mapCoordinates(geocentric.clone().negate().applyQuaternion(orientation.clone().invert()));
  const phase = MoonPhase(date);
  return { date, geocentric, sunlight, orientation, subEarth, phase, time: geoMoon.t };
};

type Geometry = ReturnType<typeof getMoonGeometry>;

export const getMoonPerspective = (geometry: Geometry, location: ObserverLocation, alignment: MoonAlignment) => {
  const { date, geocentric, sunlight, orientation, time } = geometry;
  const observer = new Observer(location.latitude, location.longitude, 0);
  const fromMoon = vector(ObserverVector(date, observer, false)).sub(geocentric);
  const distance = fromMoon.length() * auKilometers;
  const facing = fromMoon.normalize();
  const zenith = alignment === 'horizon'
    ? vector(RotateVector(Rotation_HOR_EQJ(date, observer), new Vector(0, 0, 1, time)))
    : celestialNorth;
  const right = new Vector3().crossVectors(zenith, facing);
  if (right.lengthSq() < 1e-8) right.crossVectors(celestialNorth, facing);
  right.normalize();
  const up = new Vector3().crossVectors(facing, right).normalize();

  const toScreen = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right, up, facing)).invert();
  const globe = toScreen.clone().multiply(orientation);
  const pole = textureNorth.clone().applyQuaternion(globe);
  const northAngle = (MathUtils.radToDeg(Math.atan2(pole.x, pole.y)) + 360) % 360;
  const horizontal = getHorizontalPosition(Body.Moon, date, observer);
  const sunAltitude = getHorizontalPosition(Body.Sun, date, observer, false).altitude;
  return {
    globe,
    sunlight: sunlight.clone().applyQuaternion(toScreen),
    northAngle,
    diameterArcmin: 120 * MathUtils.radToDeg(Math.asin(lunarRadius / distance)),
    illuminated: (1 + facing.dot(sunlight)) / 2,
    altitude: horizontal.altitude,
    azimuth: horizontal.azimuth,
    sunAltitude,
  };
};

export type MoonPerspective = ReturnType<typeof getMoonPerspective>;

export const findSharedMoonWindow = (center: number, left: ObserverLocation, right: ObserverLocation) => {
  const hour = 3_600_000;
  const observers = [left, right].map(({ latitude, longitude }) => new Observer(latitude, longitude, 0));
  let best: { timestamp: number; minimumAltitude: number } | null = null;
  for (let timestamp = center - 12 * hour; timestamp <= center + 12 * hour; timestamp += hour / 4) {
    const time = new Date(timestamp);
    const minimumAltitude = Math.min(...observers.map((observer) => getHorizontalPosition(Body.Moon, time, observer).altitude));
    if (minimumAltitude > 0 && (!best || minimumAltitude > best.minimumAltitude)) best = { timestamp, minimumAltitude };
  }
  return best;
};
