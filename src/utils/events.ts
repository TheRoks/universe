import * as Astronomy from 'astronomy-engine';
import { planets } from '../data/bodies';

export type AstronomicalEventKind =
  | 'moon-phase'
  | 'lunar-eclipse'
  | 'solar-eclipse'
  | 'local-solar-eclipse'
  | 'transit'
  | 'planet-alignment'
  | 'season';

export interface EventObserver {
  latitude: number;
  longitude: number;
}

export interface AstronomicalEvent {
  id: string;
  title: string;
  kind: AstronomicalEventKind;
  date: Date;
  focusBody?: string;
  description: string;
  searchText: string;
}

const PHASES = [
  { quarter: 0, title: 'New Moon' },
  { quarter: 1, title: 'First Quarter Moon' },
  { quarter: 2, title: 'Full Moon' },
  { quarter: 3, title: 'Third Quarter Moon' }
];

const SEASONS = [
  { key: 'mar_equinox', title: 'March equinox' },
  { key: 'jun_solstice', title: 'June solstice' },
  { key: 'sep_equinox', title: 'September equinox' },
  { key: 'dec_solstice', title: 'December solstice' }
] as const;

const eventId = (kind: string, date: Date, suffix = '') =>
  [kind, date.toISOString(), suffix].filter(Boolean).join(':');

const addEvent = (
  events: AstronomicalEvent[],
  input: Omit<AstronomicalEvent, 'id' | 'searchText'> & { suffix?: string }
) => {
  events.push({
    id: eventId(input.kind, input.date, input.suffix ?? input.title),
    title: input.title,
    kind: input.kind,
    date: input.date,
    focusBody: input.focusBody,
    description: input.description,
    searchText: `${input.title} ${input.description} ${input.kind}`.toLocaleLowerCase()
  });
};

const isInRange = (date: Date, start: Date, end: Date) =>
  date.getTime() >= start.getTime() && date.getTime() <= end.getTime();

/**
 * Returns astronomy-engine event predictions around a simulation date.
 * Eclipse visibility is global unless an observer is supplied for local solar eclipses.
 */
export const getAstronomicalEvents = (
  referenceDate: Date,
  options: { rangeDays?: number; observer?: EventObserver } = {}
): AstronomicalEvent[] => {
  if (!Number.isFinite(referenceDate.getTime())) return [];

  const rangeDays = Math.min(730, Math.max(30, options.rangeDays ?? 365));
  const start = new Date(referenceDate.getTime() - rangeDays * 86_400_000);
  const end = new Date(referenceDate.getTime() + rangeDays * 86_400_000);
  const events: AstronomicalEvent[] = [];

  // Standard new/quarter/full phases are efficiently enumerated as a single series.
  let quarter = Astronomy.SearchMoonQuarter(start);
  for (let count = 0; count < 120 && quarter.time.date <= end; count += 1) {
    const phase = PHASES[quarter.quarter];
    if (phase && isInRange(quarter.time.date, start, end)) {
      addEvent(events, {
        kind: 'moon-phase',
        title: phase.title,
        date: quarter.time.date,
        focusBody: 'moon',
        description: 'Geocentric lunar phase calculated by Astronomy Engine.'
      });
    }
    quarter = Astronomy.NextMoonQuarter(quarter);
  }

  let lunarEclipse = Astronomy.SearchLunarEclipse(start);
  for (let count = 0; count < 6 && lunarEclipse.peak.date <= end; count += 1) {
    if (isInRange(lunarEclipse.peak.date, start, end)) {
      addEvent(events, {
        kind: 'lunar-eclipse',
        title: `${capitalize(lunarEclipse.kind)} lunar eclipse`,
        date: lunarEclipse.peak.date,
        focusBody: 'moon',
        description: `Global lunar eclipse prediction; peak umbral obscuration ${(lunarEclipse.obscuration * 100).toFixed(0)}%. Local visibility depends on time of night and observer location.`
      });
    }
    lunarEclipse = Astronomy.NextLunarEclipse(lunarEclipse.peak);
  }

  let solarEclipse = Astronomy.SearchGlobalSolarEclipse(start);
  for (let count = 0; count < 6 && solarEclipse.peak.date <= end; count += 1) {
    if (isInRange(solarEclipse.peak.date, start, end)) {
      const center = Number.isFinite(solarEclipse.latitude) && Number.isFinite(solarEclipse.longitude)
        ? ` Central-path peak near ${solarEclipse.latitude!.toFixed(1)}° latitude, ${solarEclipse.longitude!.toFixed(1)}° longitude.`
        : '';
      addEvent(events, {
        kind: 'solar-eclipse',
        title: `${capitalize(solarEclipse.kind)} solar eclipse (global)`,
        date: solarEclipse.peak.date,
        focusBody: 'sun',
        description: `Occurs somewhere on Earth. This does not mean it is visible from the user's location.${center}`
      });
    }
    solarEclipse = Astronomy.NextGlobalSolarEclipse(solarEclipse.peak);
  }

  if (options.observer && isValidObserver(options.observer)) {
    const observer = new Astronomy.Observer(options.observer.latitude, options.observer.longitude, 0);
    let localEclipse = Astronomy.SearchLocalSolarEclipse(start, observer);
    for (let count = 0; count < 6 && localEclipse.peak.time.date <= end; count += 1) {
      if (isInRange(localEclipse.peak.time.date, start, end)) {
        const visible = localEclipse.peak.altitude > 0;
        addEvent(events, {
          kind: 'local-solar-eclipse',
          title: `${capitalize(localEclipse.kind)} solar eclipse (${visible ? 'Sun above horizon' : 'below horizon'})`,
          date: localEclipse.peak.time.date,
          focusBody: 'sun',
          description: `For ${options.observer.latitude.toFixed(2)}° latitude, ${options.observer.longitude.toFixed(2)}° longitude. Peak obscuration ${(localEclipse.obscuration * 100).toFixed(0)}%; ${visible ? 'the Sun is above the model horizon at peak' : 'the peak occurs while the Sun is below the model horizon'}.`
        });
      }
      localEclipse = Astronomy.NextLocalSolarEclipse(localEclipse.peak.time, observer);
    }
  }

  for (const body of planets) {
    if (body.id === 'earth') continue;
    const superiorPlanet = !['mercury', 'venus'].includes(body.id);
    const alignments = superiorPlanet
      ? [
        { angle: 0, title: 'opposition' },
        { angle: 180, title: 'conjunction' }
      ]
      : [
        { angle: 0, title: 'inferior conjunction' },
        { angle: 180, title: 'superior conjunction' }
      ];

    for (const alignment of alignments) {
      let date = Astronomy.SearchRelativeLongitude(body.astronomyBody, alignment.angle, start);
      for (let count = 0; count < 8 && date.date <= end; count += 1) {
        if (isInRange(date.date, start, end)) {
          addEvent(events, {
            kind: 'planet-alignment',
            title: `${body.name} ${alignment.title}`,
            date: date.date,
            focusBody: body.id,
            description: `Sun-relative ecliptic-longitude alignment from Astronomy Engine; it describes a projected alignment, not physical contact.`
          });
        }
        date = Astronomy.SearchRelativeLongitude(body.astronomyBody, alignment.angle, date.AddDays(1));
      }
    }

    if (body.id === 'mercury' || body.id === 'venus') {
      let transit = Astronomy.SearchTransit(body.astronomyBody, start);
      for (let count = 0; count < 2 && transit.peak.date <= end; count += 1) {
        if (isInRange(transit.peak.date, start, end)) {
          addEvent(events, {
            kind: 'transit',
            title: `${body.name} transit`,
            date: transit.peak.date,
            focusBody: body.id,
            description: `Geocentric transit prediction. Whether it is visible depends on the observer's location and local daylight; safe solar viewing equipment is required.`
          });
        }
        transit = Astronomy.NextTransit(body.astronomyBody, transit.finish);
      }
    }
  }

  for (let year = start.getUTCFullYear(); year <= end.getUTCFullYear(); year += 1) {
    const seasons = Astronomy.Seasons(year);
    for (const season of SEASONS) {
      const date = seasons[season.key].date;
      if (isInRange(date, start, end)) {
        addEvent(events, {
          kind: 'season',
          title: season.title,
          date,
          focusBody: 'earth',
          description: 'Earth-centered equinox or solstice time from Astronomy Engine; seasons are opposite across the hemispheres.'
        });
      }
    }
  }

  return events.sort((left, right) => left.date.getTime() - right.date.getTime());
};

const isValidObserver = (observer: EventObserver) =>
  Number.isFinite(observer.latitude) && observer.latitude >= -90 && observer.latitude <= 90 &&
  Number.isFinite(observer.longitude) && observer.longitude >= -180 && observer.longitude <= 180;

const capitalize = (value: string) => value.charAt(0).toLocaleUpperCase() + value.slice(1);
