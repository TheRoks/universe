import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { planets } from '../src/data/bodies';
import { Body, HelioVector, RotationAxis } from 'astronomy-engine';
import { MathUtils, Quaternion, Vector3 } from 'three';
import { setPlanetOrientation } from '../src/utils/planetOrientation';

const rotationPerHour: [Body, number][] = [
  [Body.Mercury, 0.26], [Body.Venus, -0.06], [Body.Earth, 15.04], [Body.Mars, 14.62],
  [Body.Jupiter, 36.27], [Body.Saturn, 33.78], [Body.Uranus, -20.88], [Body.Neptune, 22.55],
];

for (const [body, degreesPerHour] of rotationPerHour) {
  test(`${body} uses its equatorial pole and signed rotation rate`, () => {
    const date = new Date('2026-12-12T12:00:00Z');
    const later = new Date(date.getTime() + 3_600_000);
    const orientation = new Quaternion();
    const laterOrientation = new Quaternion();
    setPlanetOrientation(body, date, orientation);
    setPlanetOrientation(body, later, laterOrientation);

    const { north } = RotationAxis(body, date);
    const pole = new Vector3(0, 1, 0).applyQuaternion(orientation);
    expect(pole.distanceTo(new Vector3(north.x, north.y, north.z))).toBeLessThan(1e-10);

    const meridian = new Vector3(1, 0, 0).applyQuaternion(orientation);
    const laterMeridian = new Vector3(1, 0, 0).applyQuaternion(laterOrientation);
    const signedRotation = Math.atan2(pole.dot(new Vector3().crossVectors(meridian, laterMeridian)), meridian.dot(laterMeridian));
    expect(MathUtils.radToDeg(signedRotation)).toBeCloseTo(degreesPerHour, 2);
  });
}

const earthSubsolarPoint = (date: Date) => {
  const orientation = new Quaternion();
  setPlanetOrientation(Body.Earth, date, orientation);
  const earth = HelioVector(Body.Earth, date);
  const localSun = new Vector3(-earth.x, -earth.y, -earth.z).normalize().applyQuaternion(orientation.invert());
  return {
    latitude: MathUtils.radToDeg(Math.asin(localSun.y)),
    longitude: MathUtils.radToDeg(Math.atan2(-localSun.z, localSun.x)),
  };
};

test('Earth’s sunlight follows longitude and the seasons', () => {
  const equinoxNoon = earthSubsolarPoint(new Date('2026-03-20T12:00:00Z'));
  const equinoxEvening = earthSubsolarPoint(new Date('2026-03-20T18:00:00Z'));
  expect(equinoxNoon.latitude).toBeCloseTo(0, 0);
  expect(equinoxNoon.longitude).toBeCloseTo(2, 0);
  expect(equinoxEvening.longitude - equinoxNoon.longitude).toBeCloseTo(-90, 0);
  expect(earthSubsolarPoint(new Date('2026-06-21T12:00:00Z')).latitude).toBeCloseTo(23.44, 1);
  expect(earthSubsolarPoint(new Date('2026-12-21T12:00:00Z')).latitude).toBeCloseTo(-23.44, 1);
});


test('bundles each planetary color map locally and pins remaining external detail maps', async () => {
  for (const planet of planets) {
    expect(planet.textureUrl).toMatch(/^\/textures\//);
    const path = new URL(`../public${planet.textureUrl}`, import.meta.url);
    expect((await readFile(path)).subarray(0, 4).toString()).toBe('RIFF');
    const extras = [planet.bumpMapUrl, planet.specularMapUrl, planet.cloudMapUrl, planet.rings?.textureUrl, planet.rings?.maskUrl];
    for (const extra of extras.filter(Boolean)) expect(extra).toMatch(/threex\.planets\/[a-f0-9]{40}\/images\//);
  }
});
