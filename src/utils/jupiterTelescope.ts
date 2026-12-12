import { Body, GeoVector, HelioVector, JupiterMoons, Observer, RotationAxis } from 'astronomy-engine';
import { Vector3 } from 'three/src/math/Vector3.js';
import type { ObserverLocation } from '../hooks/useTime';
import { auKilometers, secondsPerLightAu } from './astronomyUnits';
import { getHorizontalPosition } from './observerSky';

const arcseconds = 180 / Math.PI * 3600;
const equatorialRadius = 71_492 / auKilometers;
const polarRadius = 66_854 / auKilometers;
const moonCatalog = [
  { id: 'io', name: 'Io', radius: 1821.6, color: '#ffc37d' },
  { id: 'europa', name: 'Europa', radius: 1560.8, color: '#f1ded2' },
  { id: 'ganymede', name: 'Ganymede', radius: 2634.1, color: '#9fddfb' },
  { id: 'callisto', name: 'Callisto', radius: 2410.3, color: '#c4b8ef' },
] as const;
type MoonEvent = 'transit' | 'shadow' | 'occultation';
const eventKinds: readonly MoonEvent[] = ['transit', 'shadow', 'occultation'];
const vector = ({ x, y, z }: { x: number; y: number; z: number }) => new Vector3(x, y, z);

export const getJupiterTelescope = (date: Date) => {
  const relative = vector(GeoVector(Body.Jupiter, date, true));
  const distance = relative.length();
  const emission = new Date(date.getTime() - distance * secondsPerLightAu * 1000);
  const towards = relative.normalize();
  const east = new Vector3(0, 0, 1).cross(towards).normalize();
  const north = towards.clone().cross(east);
  const pole = vector(RotationAxis(Body.Jupiter, emission).north);
  const polarProjection = Math.sqrt((pole.dot(towards) * equatorialRadius) ** 2 +
    (1 - pole.dot(towards) ** 2) * polarRadius ** 2);
  const roll = Math.atan2(pole.dot(east), pole.dot(north));
  const diskRadius = Math.atan(equatorialRadius / distance) * arcseconds;
  const diskHeight = Math.atan(polarProjection / distance) * arcseconds;
  const noonRay = vector(HelioVector(Body.Jupiter, emission)).normalize();
  const moonState = JupiterMoons(emission);
  const equatorialInverse = 1 / equatorialRadius ** 2;
  const polarCorrection = 1 / polarRadius ** 2 - equatorialInverse;
  const spheroidDot = (a: Vector3, b: Vector3) =>
    a.dot(b) * equatorialInverse + a.dot(pole) * b.dot(pole) * polarCorrection;
  const lightQuadratic = spheroidDot(noonRay, noonRay);
  const project = (point: Vector3) => {
    const depth = point.dot(towards);
    return {
      east: Math.atan2(point.dot(east), distance + depth) * arcseconds,
      north: Math.atan2(point.dot(north), distance + depth) * arcseconds,
      depth,
    };
  };
  const inDisk = (e: number, n: number) => {
    const x = e * Math.cos(roll) - n * Math.sin(roll);
    const y = e * Math.sin(roll) + n * Math.cos(roll);
    return (x / diskRadius) ** 2 + (y / diskHeight) ** 2 <= 1;
  };

  const moons = moonCatalog.map((moon) => {
    const offset = vector(moonState[moon.id]);
    const apparent = project(offset);
    const inFrontOfDisk = inDisk(apparent.east, apparent.north);
    const projection = spheroidDot(offset, noonRay);
    const discriminant = projection ** 2 - lightQuadratic * (spheroidDot(offset, offset) - 1);
    const intercept = discriminant >= 0 ? (-projection - Math.sqrt(discriminant)) / lightQuadratic : -1;
    const shadowPoint = intercept >= 0 ? offset.clone().addScaledVector(noonRay, intercept) : null;
    const shadow = shadowPoint && spheroidDot(shadowPoint, towards) < 0 ? project(shadowPoint) : null;
    return {
      ...moon,
      ...apparent,
      angularRadius: Math.atan(moon.radius / auKilometers / (distance + apparent.depth)) * arcseconds,
      transit: inFrontOfDisk && apparent.depth < 0,
      occultation: inFrontOfDisk && apparent.depth >= 0,
      shadow,
    };
  });
  return { diskRadius, diskHeight, roll, moons };
};

const fiveMinutes = 300_000;

export const upcomingJupiterEvents = (start: number) => {
  type Event = { moon: string; kind: MoonEvent; timestamp: number; begins: boolean };
  const events: Event[] = [];
  let previous = getJupiterTelescope(new Date(start)).moons;
  for (let time = start + fiveMinutes; time <= start + 48 * 3_600_000; time += fiveMinutes) {
    const moons = getJupiterTelescope(new Date(time)).moons;
    moons.forEach((moon, index) => {
      for (const kind of eventKinds) {
        const begins = Boolean(moon[kind]);
        if (begins === Boolean(previous[index][kind])) continue;
        let low = time - fiveMinutes;
        let high = time;
        while (high - low > 10_000) {
          const mid = Math.floor((low + high) / 2);
          if (Boolean(getJupiterTelescope(new Date(mid)).moons[index][kind]) === begins) high = mid;
          else low = mid;
        }
        events.push({ moon: moon.name, kind, timestamp: high, begins });
      }
    });
    previous = moons;
  }
  return events.sort((first, second) => first.timestamp - second.timestamp);
};

export const jupiterVisibility = (date: Date, location: ObserverLocation) => {
  const observer = new Observer(location.latitude, location.longitude, 0);
  const jupiter = getHorizontalPosition(Body.Jupiter, date, observer).altitude;
  const sun = getHorizontalPosition(Body.Sun, date, observer).altitude;
  return { altitude: jupiter, suitable: jupiter >= 10 && sun <= -6 };
};
