import { Body, EquatorFromVector, GeoVector, Horizon, Observer, ObserverVector, Rotation_EQJ_EQD, RotateVector, Vector } from 'astronomy-engine';
import { Quaternion, Vector3 } from 'three';
import { apophisStart, apophisStep } from '../data/apophisVectors';
import type { ObserverLocation } from '../hooks/useTime';
import { apophisEnd, apophisState, earthMeanRadiusKm } from './apophis';
import { auKilometers } from './astronomyUnits';
import { mapDirection, setPlanetOrientation } from './planetOrientation';

// ESA NEOCC lists this H/G pair together, with G marked as assumed.
const absoluteMagnitude = 18.893;
const slope = 0.15;
const twilightLimit = -6;

const fromObserver = (timestamp: number, observer: Observer) => {
  const date = new Date(timestamp);
  const earth = ObserverVector(date, observer, false);
  const [x, y, z] = apophisState(timestamp).position;
  return new Vector(x / auKilometers - earth.x, y / auKilometers - earth.y, z / auKilometers - earth.z, earth.t);
};

export const observeApophis = (timestamp: number, location: ObserverLocation) => {
  const date = new Date(timestamp);
  const observer = new Observer(location.latitude, location.longitude, 0);
  const offset = fromObserver(timestamp, observer);
  const equatorial = EquatorFromVector(RotateVector(Rotation_EQJ_EQD(date), offset));
  const horizontal = Horizon(date, observer, equatorial.ra, equatorial.dec);
  const sun = GeoVector(Body.Sun, date, false);
  const [x, y, z] = apophisState(timestamp).position;
  const toSun = new Vector3(sun.x - x / auKilometers, sun.y - y / auKilometers, sun.z - z / auKilometers);
  const toObserver = new Vector3(-offset.x, -offset.y, -offset.z);
  const sunAltitude = Math.asin(new Vector3(sun.x, sun.y, sun.z).normalize().dot(
    mapDirection(location.latitude, location.longitude, new Vector3()).applyQuaternion(fixedToEquatorial(date)),
  )) * 180 / Math.PI;
  const phaseTangent = Math.tan(toSun.angleTo(toObserver) / 2);
  const phase = (1 - slope) * Math.exp(-3.33 * phaseTangent ** 0.63) + slope * Math.exp(-1.87 * phaseTangent ** 1.22);
  const magnitude = absoluteMagnitude + 5 * Math.log10(toSun.length() * offset.Length()) - 2.5 * Math.log10(phase);
  return { altitude: horizontal.altitude, azimuth: horizontal.azimuth, sunAltitude, magnitude };
};

const fixedToEquatorial = (date: Date) => {
  const rotation = new Quaternion();
  setPlanetOrientation(Body.Earth, date, rotation);
  return rotation;
};

export const apophisMotion = (timestamp: number, location: ObserverLocation) => {
  const observer = new Observer(location.latitude, location.longitude, 0);
  const before = Math.max(apophisStart, timestamp - 30_000);
  const after = Math.min(apophisEnd, timestamp + 30_000);
  const first = fromObserver(before, observer);
  const second = fromObserver(after, observer);
  return new Vector3(first.x, first.y, first.z).angleTo(new Vector3(second.x, second.y, second.z)) * 180 / Math.PI * 60 * 60_000 / (after - before);
};

export const bestApophisWindow = (location: ObserverLocation) => {
  let best: { timestamp: number; magnitude: number } | null = null;
  for (let timestamp = apophisStart; timestamp <= apophisEnd; timestamp += apophisStep) {
    const observation = observeApophis(timestamp, location);
    if (observation.altitude >= 10 && observation.sunAltitude <= twilightLimit && (!best || observation.magnitude < best.magnitude)) {
      best = { timestamp, magnitude: observation.magnitude };
    }
  }
  return best;
};

const mapResolution = 4;
const grid = Array.from({ length: 180 / mapResolution * 360 / mapResolution }, (_, index) => {
  const row = Math.floor(index / (360 / mapResolution));
  const column = index % (360 / mapResolution);
  const unit = mapDirection(90 - (row + 0.5) * mapResolution, (column + 0.5) * mapResolution - 180, new Vector3());
  const edge = mapResolution * 2;
  return { unit, path: `M${column * edge} ${row * edge}h${edge}v${edge}h-${edge}z` };
});

export const apophisCoverage = (timestamp: number) => {
  const date = new Date(timestamp);
  const inverse = fixedToEquatorial(date).invert();
  const asteroid = new Vector3(...apophisState(timestamp).position).applyQuaternion(inverse);
  const solar = GeoVector(Body.Sun, date, false);
  const sun = new Vector3(solar.x, solar.y, solar.z).normalize().applyQuaternion(inverse);
  const darkness = Math.sin(twilightLimit * Math.PI / 180);
  const afterTwilight = [];
  const brighterSky = [];
  for (const { unit, path } of grid) {
    if (unit.dot(asteroid) < earthMeanRadiusKm) continue;
    if (unit.dot(sun) <= darkness) afterTwilight.push(path);
    else brighterSky.push(path);
  }
  return { afterTwilight: afterTwilight.join(''), brighterSky: brighterSky.join('') };
};
