import { BaryState, Body } from 'astronomy-engine';
import { MathUtils, Quaternion, Vector3 } from 'three';
import { mapDirection, setPlanetOrientation } from './planetOrientation';
import { secondsPerLightAu } from './astronomyUnits';

const auKilometers = 149_597_870.7;
const latitude = -4.6;
const longitude = 137.4;
const position = (body: Body, timestamp: number) => {
  const { x, y, z } = BaryState(body, new Date(timestamp));
  return new Vector3(x, y, z);
};

export const curiosityImageSource = 'https://science.nasa.gov/resource/bright-evening-star-seen-from-mars-is-earth/';

export const getMarsSky = (timestamp: number) => {
  const orientation = new Quaternion();
  setPlanetOrientation(Body.Mars, new Date(timestamp), orientation);
  const up = mapDirection(latitude, longitude, new Vector3()).applyQuaternion(orientation);
  const lon = MathUtils.degToRad(longitude);
  const east = new Vector3(-Math.sin(lon), 0, -Math.cos(lon)).applyQuaternion(orientation);
  const north = up.clone().cross(east);
  const pole = new Vector3(0, 1, 0).applyQuaternion(orientation);
  const meridian = up.clone().addScaledVector(pole, -up.dot(pole)).normalize();
  const observer = position(Body.Mars, timestamp).addScaledVector(up, 3389.5 / auKilometers);

  const getTarget = (id: Body) => {
    let lightSeconds = 0;
    let offset = new Vector3();
    for (let iteration = 0; iteration < 4; iteration += 1) {
      offset = position(id, timestamp - lightSeconds * 1000).sub(observer);
      lightSeconds = offset.length() * secondsPerLightAu;
    }
    const distanceKm = offset.length() * auKilometers;
    const direction = offset.normalize();
    const azimuth = MathUtils.radToDeg(Math.atan2(direction.dot(east), direction.dot(north)));
    return {
      direction, azimuth: (azimuth + 360) % 360,
      altitude: MathUtils.radToDeg(Math.asin(MathUtils.clamp(direction.dot(up), -1, 1))),
      lightSeconds, distanceKm,
    };
  };

  const sun = getTarget(Body.Sun);
  const earth = getTarget(Body.Earth);
  const moon = getTarget(Body.Moon);
  const hourAngle = Math.atan2(-sun.direction.dot(east), sun.direction.dot(meridian));
  return {
    sun, earth, moon,
    solarHour: (12 + hourAngle * 12 / Math.PI + 24) % 24,
    separationDegrees: MathUtils.radToDeg(earth.direction.angleTo(moon.direction)),
  };
};

export const getCuriosityPhotoTime = () => {
  const midnight = Date.UTC(2014, 0, 31);
  const step = 15 * 60_000;
  let previous = getMarsSky(midnight).sun.altitude;
  for (let timestamp = midnight + step; timestamp <= midnight + 27 * 3_600_000; timestamp += step) {
    const next = getMarsSky(timestamp).sun.altitude;
    if (previous >= 0 && next < 0) {
      let low = timestamp - step;
      let high = timestamp;
      while (high - low > 1000) {
        const mid = Math.floor((high + low) / 2);
        if (getMarsSky(mid).sun.altitude < 0) high = mid;
        else low = mid;
      }
      return Math.round((high + 80 * 60_000) / 1000) * 1000;
    }
    previous = next;
  }
  return midnight;
};
