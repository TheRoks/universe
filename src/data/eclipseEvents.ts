import type { ObserverLocation } from '../hooks/useTime';

export type EclipseSite = ObserverLocation & { name: string };
export interface EclipseEdition {
  id: string;
  dateLabel: string;
  title: string;
  start: number;
  end: number;
  source: string;
  pathSource: string;
  mapCenter: readonly [latitude: number, longitude: number];
  sites: readonly [EclipseSite, EclipseSite, ...EclipseSite[]];
}

const nasa = 'https://eclipse.gsfc.nasa.gov';
export const eclipseEditions = [
  {
    id: '2024-04-08', dateLabel: '8 April 2024', title: 'Total solar eclipse',
    start: Date.UTC(2024, 3, 8, 15), end: Date.UTC(2024, 3, 8, 22),
    source: `${nasa}/SEbeselm/SEbeselm2001/SE2024Apr08Tbeselm.html`,
    pathSource: `${nasa}/SEpath/SEpath2001/SE2024Apr08Tpath.html`, mapCenter: [28, -96],
    sites: [
      { name: 'Dallas', latitude: 32.7767, longitude: -96.797, timeZone: 'America/Chicago' },
      { name: 'Mazatlán', latitude: 23.2494, longitude: -106.4111, timeZone: 'America/Mazatlan' },
      { name: 'New York', latitude: 40.7128, longitude: -74.006, timeZone: 'America/New_York' },
    ],
  },
  {
    id: '2027-02-06', dateLabel: '6 February 2027', title: 'Annular solar eclipse',
    start: Date.UTC(2027, 1, 6, 12), end: Date.UTC(2027, 1, 6, 20),
    source: `${nasa}/SEbeselm/SEbeselm2001/SE2027Feb06Abeselm.html`,
    pathSource: `${nasa}/SEpath/SEpath2001/SE2027Feb06Apath.html`, mapCenter: [-20, -35],
    sites: [
      { name: 'Quellón', latitude: -43.1186, longitude: -73.6165, timeZone: 'America/Santiago' },
      { name: 'Buenos Aires', latitude: -34.6037, longitude: -58.3816, timeZone: 'America/Argentina/Buenos_Aires' },
      { name: 'Cape Town', latitude: -33.9249, longitude: 18.4241, timeZone: 'Africa/Johannesburg' },
    ],
  },
  {
    id: '2027-08-02', dateLabel: '2 August 2027', title: 'Total solar eclipse',
    start: Date.UTC(2027, 7, 2, 7), end: Date.UTC(2027, 7, 2, 14),
    source: `${nasa}/SEbeselm/SEbeselm2001/SE2027Aug02Tbeselm.html`,
    pathSource: `${nasa}/SEpath/SEpath2001/SE2027Aug02Tpath.html`, mapCenter: [22, 24],
    sites: [
      { name: 'Luxor', latitude: 25.6872, longitude: 32.6396, timeZone: 'Africa/Cairo' },
      { name: 'Gibraltar', latitude: 36.1408, longitude: -5.3536, timeZone: 'Europe/Gibraltar' },
      { name: 'Amsterdam', latitude: 52.3676, longitude: 4.9041, timeZone: 'Europe/Amsterdam' },
    ],
  },
] as const satisfies readonly EclipseEdition[];

export const defaultEclipseEdition = eclipseEditions[2];
export const eclipseEditionAt = (timestamp: number): EclipseEdition =>
  eclipseEditions.find(({ start, end }) => timestamp >= start && timestamp <= end) ?? defaultEclipseEdition;
