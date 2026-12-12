import {
  Body,
  GeoMoonState,
  HelioState,
  HelioVector,
  Illumination,
  JupiterMoons,
  MakeTime
} from 'astronomy-engine';
import { dwarfPlanets, planets } from '../data/bodies';
import { getCatalogBody } from '../data/bodyCatalog';
import { getMissionSamples } from '../data/missionReplays';
import { missions } from '../data/missions';
import { smallBodies } from '../data/smallBodies';
import { AU_SCALE, MOON_ORBIT_SCALE, getDwarfPlanetPosition, getMoonPosition } from './astronomy';
import { getTrajectoryState, toEquatorial } from './trajectory';

const AU_KILOMETERS = 149597870.7;
const SECONDS_PER_DAY = 86400;
const DAYS_PER_YEAR = 365.25;

type Vector3Tuple = [number, number, number];

export interface BodyMeasurements {
  distanceFromSunAu: number;
  distanceFromEarthAu: number;
  speedKilometersPerSecond?: number;
  speedFrame?: string;
  illuminatedFraction?: number;
}

const magnitude = ([x, y, z]: Vector3Tuple): number => Math.hypot(x, y, z);

const subtract = (left: Vector3Tuple, right: Vector3Tuple): Vector3Tuple => [
  left[0] - right[0],
  left[1] - right[1],
  left[2] - right[2]
];

const add = (left: Vector3Tuple, right: Vector3Tuple): Vector3Tuple => [
  left[0] + right[0],
  left[1] + right[1],
  left[2] + right[2]
];

const vectorFromState = (state: { x: number; y: number; z: number }): Vector3Tuple =>
  [state.x, state.y, state.z];

const speedFromState = (state: { vx: number; vy: number; vz: number }): number =>
  Math.hypot(state.vx, state.vy, state.vz) * AU_KILOMETERS / SECONDS_PER_DAY;

export const getBodyMeasurements = (id: string, date: Date): BodyMeasurements | null => {
  const catalogBody = getCatalogBody(id);
  if (!catalogBody) return null;

  const time = MakeTime(date);
  const earthPosition = vectorFromState(HelioVector(Body.Earth, time));
  let heliocentricPosition: Vector3Tuple = [0, 0, 0];
  let speedKilometersPerSecond: number | undefined;
  let speedFrame: string | undefined;

  if (id === 'sun') {
    heliocentricPosition = [0, 0, 0];
  } else {
    const planet = planets.find((item) => item.id === id);
    if (planet) {
      heliocentricPosition = vectorFromState(HelioVector(planet.astronomyBody, time));
      speedKilometersPerSecond = speedFromState(HelioState(planet.astronomyBody, time));
      speedFrame = 'heliocentric';
    } else {
      const dwarfPlanet = dwarfPlanets.find((item) => item.id === id);
      if (dwarfPlanet) {
        if (dwarfPlanet.astronomyBody) {
          heliocentricPosition = vectorFromState(HelioVector(dwarfPlanet.astronomyBody, time));
          speedKilometersPerSecond = speedFromState(HelioState(dwarfPlanet.astronomyBody, time));
          speedFrame = 'heliocentric';
        } else {
          const position = getDwarfPlanetPosition(dwarfPlanet, date);
          heliocentricPosition = [
            position[0] / AU_SCALE,
            position[1] / AU_SCALE,
            position[2] / AU_SCALE
          ];
          const periodDays = dwarfPlanet.orbitPeriod * DAYS_PER_YEAR;
          speedKilometersPerSecond =
            (2 * Math.PI * dwarfPlanet.orbitRadius * AU_KILOMETERS) /
            (periodDays * SECONDS_PER_DAY);
          speedFrame = 'approximate circular orbit around the Sun';
        }
      } else {
        const mission = missions.find((item) => item.id === id);
        const smallBody = smallBodies.find((item) => item.id === id);
        const samples = mission ? getMissionSamples(mission) : smallBody?.samples;
        const trajectoryState = samples ? getTrajectoryState(samples, date) : null;

        if (samples) {
          if (!trajectoryState) return null;
          heliocentricPosition = toEquatorial(trajectoryState.positionAu);
          speedKilometersPerSecond = magnitude([
            trajectoryState.velocityAuPerDay[0],
            trajectoryState.velocityAuPerDay[1],
            trajectoryState.velocityAuPerDay[2]
          ]) * AU_KILOMETERS / SECONDS_PER_DAY;
          speedFrame = 'heliocentric (linear sample interval)';
        } else {
          const parent = planets.find((item) => item.moons?.some((moon) => moon.id === id));
          const moon = parent?.moons?.find((item) => item.id === id);
          if (!parent || !moon) return null;

          let relativePosition: Vector3Tuple;
          if (parent.astronomyBody === Body.Earth && moon.name === 'Moon') {
            const state = GeoMoonState(time);
            relativePosition = vectorFromState(state);
            speedKilometersPerSecond = speedFromState(state);
          } else if (parent.astronomyBody === Body.Jupiter) {
            const states = JupiterMoons(time);
            const state = states[moon.name.toLocaleLowerCase() as keyof typeof states];
            relativePosition = vectorFromState(state);
            speedKilometersPerSecond = speedFromState(state);
          } else {
            const scenePosition = getMoonPosition(parent.astronomyBody, moon, date);
            relativePosition = [
              scenePosition[0] / (AU_SCALE * MOON_ORBIT_SCALE),
              scenePosition[1] / (AU_SCALE * MOON_ORBIT_SCALE),
              scenePosition[2] / (AU_SCALE * MOON_ORBIT_SCALE)
            ];
            if (moon.orbitRadius && moon.orbitPeriod) {
              speedKilometersPerSecond =
                (2 * Math.PI * moon.orbitRadius) /
                (Math.abs(moon.orbitPeriod) * SECONDS_PER_DAY);
            }
          }

          const parentPosition = vectorFromState(HelioVector(parent.astronomyBody, time));
          heliocentricPosition = add(parentPosition, relativePosition);
          speedFrame = 'relative to ' + parent.name;
        }
      }
    }
  }

  let illuminatedFraction: number | undefined;
  if ((catalogBody.kind === 'planet' || catalogBody.kind === 'moon') && id !== 'earth') {
    illuminatedFraction = Illumination(
      catalogBody.kind === 'moon'
        ? Body.Moon
        : (planets.find((item) => item.id === id)?.astronomyBody as Body),
      time
    ).phase_fraction;
  }

  return {
    distanceFromSunAu: magnitude(heliocentricPosition),
    distanceFromEarthAu: magnitude(subtract(heliocentricPosition, earthPosition)),
    speedKilometersPerSecond,
    speedFrame,
    illuminatedFraction
  };
};
