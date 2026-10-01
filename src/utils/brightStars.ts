import * as Astronomy from 'astronomy-engine';
import catalog from '../data/brightStars.json';

export interface BrightStarRecord {
  hr: number;
  raDeg: number;
  decDeg: number;
  magnitude: number;
  pmRaArcsecPerYear: number | null;
  pmDecArcsecPerYear: number | null;
  name?: string;
}

export interface BrightStarPosition {
  id: string;
  hr: number;
  name: string;
  magnitude: number;
  azimuth: number;
  altitude: number;
  direction: readonly [number, number, number];
}

export const brightStarCatalogAttribution = catalog.attribution;
export const brightStarCatalogCount = catalog.stars.length;

const records = catalog.stars as BrightStarRecord[];
const ARCSECONDS_TO_RADIANS = Math.PI / (180 * 3600);
const MILLISECONDS_PER_JULIAN_YEAR = 365.25 * 24 * 60 * 60 * 1000;
const J2000_EPOCH_MS = Date.UTC(2000, 0, 1, 12);

/**
 * Convert the full catalog from FK5 J2000 coordinates into the local horizon.
 * Proper motions are tangent-plane components in arcseconds/year.
 */
export const getBrightStarPositions = (
  latitude: number,
  longitude: number,
  date: Date
): BrightStarPosition[] => {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180 ||
      !Number.isFinite(date.getTime())) return [];

  const astroTime = Astronomy.MakeTime(date);
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  const toHorizontal = Astronomy.Rotation_EQJ_HOR(astroTime, observer);
  const yearsSinceJ2000 = (date.getTime() - J2000_EPOCH_MS) / MILLISECONDS_PER_JULIAN_YEAR;

  return records.flatMap((star) => {
    const rightAscension = star.raDeg * Math.PI / 180;
    const declination = star.decDeg * Math.PI / 180;
    const cosDeclination = Math.cos(declination);
    const sinDeclination = Math.sin(declination);
    const cosRightAscension = Math.cos(rightAscension);
    const sinRightAscension = Math.sin(rightAscension);

    const position = new Astronomy.Vector(
      cosDeclination * cosRightAscension,
      cosDeclination * sinRightAscension,
      sinDeclination,
      astroTime
    );
    const east = new Astronomy.Vector(-sinRightAscension, cosRightAscension, 0, astroTime);
    const north = new Astronomy.Vector(
      -sinDeclination * cosRightAscension,
      -sinDeclination * sinRightAscension,
      cosDeclination,
      astroTime
    );
    const eastMotion = (star.pmRaArcsecPerYear ?? 0) * yearsSinceJ2000 * ARCSECONDS_TO_RADIANS;
    const northMotion = (star.pmDecArcsecPerYear ?? 0) * yearsSinceJ2000 * ARCSECONDS_TO_RADIANS;
    const propagated = new Astronomy.Vector(
      position.x + east.x * eastMotion + north.x * northMotion,
      position.y + east.y * eastMotion + north.y * northMotion,
      position.z + east.z * eastMotion + north.z * northMotion,
      astroTime
    );
    const horizontal = Astronomy.RotateVector(toHorizontal, propagated);
    const length = horizontal.Length();
    if (length === 0 || !Number.isFinite(length)) return [];

    const azimuth = (Math.atan2(-horizontal.y, horizontal.x) * 180 / Math.PI + 360) % 360;
    const geometricAltitude = Math.asin(Math.max(-1, Math.min(1, horizontal.z / length))) * 180 / Math.PI;
    const altitude = geometricAltitude + Astronomy.Refraction('normal', geometricAltitude);
    if (!Number.isFinite(azimuth) || !Number.isFinite(altitude)) return [];
    const azimuthRadians = azimuth * Math.PI / 180;
    const altitudeRadians = altitude * Math.PI / 180;
    const horizontalDistance = Math.cos(altitudeRadians);

    return [{
      id: `hr-${star.hr}`,
      hr: star.hr,
      name: star.name || `HR ${star.hr}`,
      magnitude: star.magnitude,
      azimuth,
      altitude,
      direction: [
        Math.sin(azimuthRadians) * horizontalDistance,
        Math.sin(altitudeRadians),
        -Math.cos(azimuthRadians) * horizontalDistance
      ]
    }];
  });
};
