import { Body, MoonPhase, Observer } from 'astronomy-engine';
import type { ObserverLocation } from '../hooks/useTime';
import { getHorizontalPosition, observerSkyTargets } from './observerSky';

const hour = 3_600_000;
const nightTargets = observerSkyTargets.filter(({ body }) =>
  body !== Body.Sun && body !== Body.Uranus && body !== Body.Neptune,
);

const zonedFields = (date: Date, timeZone: string) => {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  });
  const result = Object.fromEntries(format.formatToParts(date).map(({ type, value }) => [type, Number(value)]));
  return { year: result.year, month: result.month - 1, day: result.day, hour: result.hour, minute: result.minute };
};

export const getCalendarNoon = (year: number, month: number, day: number, timeZone: string) => {
  const local = Date.UTC(year, month, day, 12);
  let timestamp = local;
  for (let correction = 0; correction < 2; correction += 1) {
    const actual = zonedFields(new Date(timestamp), timeZone);
    timestamp += local - Date.UTC(actual.year, actual.month, actual.day, actual.hour, actual.minute);
  }
  return timestamp;
};

export const getLocalNoon = (date: Date, timeZone: string, daysAfter = 0) => {
  const { year, month, day } = zonedFields(date, timeZone);
  return getCalendarNoon(year, month, day + daysAfter, timeZone);
};

export const getObservingNight = (date: Date, timeZone: string) => {
  const { year, month, day, hour } = zonedFields(date, timeZone);
  return getCalendarNoon(year, month, hour < 12 ? day - 1 : day, timeZone);
};

export const getTonightPlan = (start: number, location: ObserverLocation) => {
  const end = getLocalNoon(new Date(start), location.timeZone, 1);
  const observer = new Observer(location.latitude, location.longitude, 0);
  const timestamps = Array.from({ length: Math.round((end - start) / (hour / 4)) + 1 }, (_, index) => start + index * hour / 4);
  const daylight = timestamps.map((stamp) => getHorizontalPosition(Body.Sun, new Date(stamp), observer).altitude > -6);
  const targets = nightTargets.map((target) => {
    const samples = timestamps.map((stamp, index) => ({
      timestamp: stamp,
      ...getHorizontalPosition(target.body, new Date(stamp), observer),
      twilight: daylight[index],
    }));
    const best = samples.reduce<(typeof samples)[number] | null>((previous, sample) => {
      if (sample.twilight || sample.altitude < 10) return previous;
      return !previous || sample.altitude > previous.altitude ? sample : previous;
    }, null);
    return { ...target, samples, best };
  }).sort((a, b) => (b.best?.altitude ?? -90) - (a.best?.altitude ?? -90));
  const phase = MoonPhase(new Date(start + 9 * hour));
  const moonPhases = ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
  return { start, end, daylight, targets, moonPhase: moonPhases[Math.round(phase / 45) % moonPhases.length] };
};

export const compassDirection = (azimuth: number) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(azimuth / 45) % 8];
