import { Body, Equator, Horizon, Observer, SearchRiseSet } from 'astronomy-engine';

export interface ObserverSkyTarget {
  id: string;
  name: string;
  body: Body;
}

export interface ObserverSkyPosition {
  id: string;
  name: string;
  altitude: number;
  azimuth: number;
  nextRise: Date | null;
  nextSet: Date | null;
}

export const observerSkyTargets: ObserverSkyTarget[] = [
  { id: 'sun', name: 'Sun', body: Body.Sun },
  { id: 'moon', name: 'Moon', body: Body.Moon },
  { id: 'mercury', name: 'Mercury', body: Body.Mercury },
  { id: 'venus', name: 'Venus', body: Body.Venus },
  { id: 'mars', name: 'Mars', body: Body.Mars },
  { id: 'jupiter', name: 'Jupiter', body: Body.Jupiter },
  { id: 'saturn', name: 'Saturn', body: Body.Saturn },
  { id: 'uranus', name: 'Uranus', body: Body.Uranus },
  { id: 'neptune', name: 'Neptune', body: Body.Neptune }
];

export const getHorizontalPosition = (body: Body, date: Date, observer: Observer, refract = true) => {
  const equatorial = Equator(body, date, observer, true, true);
  return Horizon(date, observer, equatorial.ra, equatorial.dec, refract ? 'normal' : undefined);
};

/** Calculate local horizontal coordinates and the next rise/set within seven days. */
export const getObserverSkyPositions = (
  latitude: number,
  longitude: number,
  date: Date
): ObserverSkyPosition[] => {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180 ||
      !Number.isFinite(date.getTime())) return [];

  const observer = new Observer(latitude, longitude, 0);
  return observerSkyTargets.flatMap((target) => {
    try {
      const horizontal = getHorizontalPosition(target.body, date, observer);
      const nextRise = SearchRiseSet(target.body, observer, +1, date, 7)?.date ?? null;
      const nextSet = SearchRiseSet(target.body, observer, -1, date, 7)?.date ?? null;
      return [{
        id: target.id,
        name: target.name,
        altitude: horizontal.altitude,
        azimuth: horizontal.azimuth,
        nextRise,
        nextSet
      }];
    } catch {
      return [];
    }
  });
};
