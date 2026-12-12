import { Body, Equator, Horizon, Observer, SearchRiseSet } from 'astronomy-engine';
import type { ObserverLocation } from '../hooks/useTime';

export const observerCities: readonly (ObserverLocation & { name: string })[] = [
  { name: 'Amsterdam', latitude: 52.3676, longitude: 4.9041, timeZone: 'Europe/Amsterdam' },
  { name: 'Cairo', latitude: 30.0444, longitude: 31.2357, timeZone: 'Africa/Cairo' },
  { name: 'Cape Town', latitude: -33.9249, longitude: 18.4241, timeZone: 'Africa/Johannesburg' },
  { name: 'Dakar', latitude: 14.7167, longitude: -17.4677, timeZone: 'Africa/Dakar' },
  { name: 'London', latitude: 51.5072, longitude: -0.1276, timeZone: 'Europe/London' },
  { name: 'New York', latitude: 40.7128, longitude: -74.006, timeZone: 'America/New_York' },
  { name: 'São Paulo', latitude: -23.5505, longitude: -46.6333, timeZone: 'America/Sao_Paulo' },
  { name: 'Singapore', latitude: 1.3521, longitude: 103.8198, timeZone: 'Asia/Singapore' },
  { name: 'Sydney', latitude: -33.8688, longitude: 151.2093, timeZone: 'Australia/Sydney' },
  { name: 'Tokyo', latitude: 35.6762, longitude: 139.6503, timeZone: 'Asia/Tokyo' },
];

export const getEarthDaylight = (location: ObserverLocation, date: Date) => {
  const observer = new Observer(location.latitude, location.longitude, 0);
  const { ra, dec } = Equator(Body.Sun, date, observer, true, true);
  const { altitude } = Horizon(date, observer, ra, dec);
  const sunrise = SearchRiseSet(Body.Sun, observer, 1, date, 2)?.date;
  const sunset = SearchRiseSet(Body.Sun, observer, -1, date, 2)?.date;
  const isDay = sunrise && sunset ? sunset < sunrise : altitude >= -0.833;
  return { altitude, isDay, sunrise, sunset };
};

export const formatDuration = (milliseconds: number) => {
  const minutes = Math.max(0, Math.round(milliseconds / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes} min`;
};
