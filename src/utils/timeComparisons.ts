import { Body, EquatorFromVector, GeoVector, Illumination, RotateVector, Rotation_EQJ_EQD } from 'astronomy-engine';

const radians = Math.PI / 180;
export const dayMs = 86_400_000;

export const daylightHours = (date: Date, latitude: number) => {
  const { dec } = EquatorFromVector(RotateVector(Rotation_EQJ_EQD(date), GeoVector(Body.Sun, date, true)));
  const tilt = dec * radians;
  const lat = latitude * radians;
  const horizon = Math.sin(-0.833 * radians);
  const cosine = (horizon - Math.sin(lat) * Math.sin(tilt)) / (Math.cos(lat) * Math.cos(tilt));
  return Math.acos(Math.max(-1, Math.min(1, cosine))) * 24 / Math.PI;
};

export const venusAppearance = (date: Date) => {
  const venus = Illumination(Body.Venus, date);
  const angularDiameter = 2 * Math.atan(6051.8 / (venus.geo_dist * 149_597_870.7)) / radians * 3600;
  return { phase: venus.phase_fraction, angularDiameter };
};

export const comparisonDate = (date: Date, month: number, day: number) =>
  new Date(Date.UTC(date.getUTCFullYear(), month, day) + ((date.getTime() % dayMs + dayMs) % dayMs));
