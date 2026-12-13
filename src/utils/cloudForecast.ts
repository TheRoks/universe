import type { ObserverLocation } from '../hooks/useTime';

export const forecastSource = 'https://open-meteo.com/';
export const cloudForecastUrl = ({ latitude, longitude }: ObserverLocation) => {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude: latitude.toFixed(1), longitude: longitude.toFixed(1), hourly: 'cloud_cover',
    timeformat: 'unixtime', timezone: 'GMT', forecast_days: '4',
  }).toString();
  return url;
};

export const readCloudForecast = (input: unknown) => {
  const forecast = new Map<number, number>();
  if (!input || typeof input !== 'object' || !('hourly' in input)) return forecast;
  const { hourly } = input;
  if (!hourly || typeof hourly !== 'object' || !('time' in hourly) || !('cloud_cover' in hourly)) return forecast;
  if (!Array.isArray(hourly.time) || !Array.isArray(hourly.cloud_cover)) return forecast;
  const cover: unknown[] = hourly.cloud_cover;
  hourly.time.forEach((time: unknown, index) => {
    const value = cover[index];
    if (typeof time === 'number' && Number.isFinite(time) && typeof value === 'number' && value >= 0 && value <= 100) {
      forecast.set(time * 1000, value);
    }
  });
  return forecast;
};

export const hourlyCloudCover = (forecast: ReadonlyMap<number, number>, timestamp: number) =>
  forecast.get(Math.round(timestamp / 3_600_000) * 3_600_000);
