import { Body, Observer } from 'astronomy-engine';
import type { ObserverLocation } from '../hooks/useTime';
import { getHorizontalPosition, observerSkyTargets } from './observerSky';
import { getCalendarNoon, getLocalNoon } from './tonight';

const hour = 3_600_000;
const week = 7 * 24 * hour;
export const visibilityTargets = observerSkyTargets.filter(({ body }) => body !== Body.Sun && body !== Body.Moon);
export const darknessThresholds = { civil: -6, astronomical: -18 } as const;

export interface VisibilityRequest {
  location: ObserverLocation;
  year: number;
  target: Body;
  darkness: keyof typeof darknessThresholds;
}

export type VisibilityBand = 'light' | 'low' | 'visible' | 'high' | 'highest';

const bandRank: Record<VisibilityBand, number> = { light: 0, low: 1, visible: 2, high: 3, highest: 4 };

export interface VisibilityNight {
  noon: number;
  month: number;
  hours: (VisibilityBand | null)[];
  darkHours: number;
  eligibleHours: number;
  best: { timestamp: number; altitude: number; azimuth: number } | null;
}

export type VisibilityResult = { nights: VisibilityNight[]; bestIndex: number };

export const getPlanetVisibility = ({ location, year, target, darkness }: VisibilityRequest): VisibilityResult => {
  const observer = new Observer(location.latitude, location.longitude, 0);
  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: location.timeZone, hour: '2-digit', hourCycle: 'h23' });
  const start = Date.UTC(year, 0, 1, 12);
  const end = Date.UTC(year + 1, 0, 1, 12);
  const nights: VisibilityNight[] = [];
  let bestIndex = -1;

  for (let day = start; day < end; day += week) {
    const calendarDay = new Date(day);
    const month = calendarDay.getUTCMonth();
    const noon = getCalendarNoon(year, month, calendarDay.getUTCDate(), location.timeZone);
    const nextNoon = getLocalNoon(new Date(noon), location.timeZone, 1);
    const hours: VisibilityNight['hours'] = Array(24).fill(null);
    let darkHours = 0;
    let eligibleHours = 0;
    let best: VisibilityNight['best'] = null;

    for (let timestamp = noon; timestamp < nextNoon; timestamp += hour) {
      const time = new Date(timestamp);
      const slot = (Number(clock.format(time)) + 12) % 24;
      const sun = getHorizontalPosition(Body.Sun, time, observer, false);
      if (sun.altitude > darknessThresholds[darkness]) {
        hours[slot] ??= 'light';
        continue;
      }
      darkHours += 1;
      const { altitude, azimuth } = getHorizontalPosition(target, time, observer);
      const band = altitude < 10 ? 'low' : altitude < 35 ? 'visible' : altitude < 60 ? 'high' : 'highest';
      const earlier = hours[slot];
      if (!earlier || bandRank[band] > bandRank[earlier]) hours[slot] = band;
      if (band === 'low') continue;
      eligibleHours += 1;
      if (!best || altitude > best.altitude) best = { timestamp, altitude, azimuth };
    }

    const yearBest = nights[bestIndex]?.best;
    if (best && (!yearBest || best.altitude > yearBest.altitude)) bestIndex = nights.length;
    nights.push({ noon, month, hours, darkHours, eligibleHours, best });
  }

  return { nights, bestIndex };
};
