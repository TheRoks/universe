export const stormStart = Date.UTC(2024, 4, 8);
export const stormEnd = Date.UTC(2024, 4, 12);
export const stormSources = {
  solar: 'https://svs.gsfc.nasa.gov/14588/',
  shock: 'https://kauai.ccmc.gsfc.nasa.gov/DONKI/view/Alert/30944/1',
  wind: 'https://www.stce.be/movies/STCE%20AR/STCE%20Annual%20Report%202024_FINAL.pdf#page=11',
  aurora: 'https://science.nasa.gov/earth/earth-observatory/historic-geomagnetic-storm-dazzles-152815/',
  kp: 'https://doi.org/10.5880/Kp.0001',
  recent: 'https://www.swpc.noaa.gov/products/planetary-k-index',
  forecast: 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast',
};

export const stormEvents = [
  { id: 'sun', time: Date.UTC(2024, 4, 8, 5, 9), name: 'X1.0 flare', place: 'Sun · Active Region 13664',
    summary: 'Solar Dynamics Observatory recorded a strong flare. Several eruptions over the following days contributed to the storm.', source: 'solar' },
  { id: 'wind', time: Date.UTC(2024, 4, 10, 16, 36), name: 'Interplanetary shock', place: 'Near Earth · L1 monitors',
    summary: 'ACE and DSCOVR detected an incoming shock. Solar-wind speed rose from roughly 460 km/s to around 700 km/s.', source: 'shock' },
  { id: 'storm', time: Date.UTC(2024, 4, 11), name: 'Kp reaches 9', place: 'Earth · Ground magnetometers',
    summary: 'The definitive planetary index reached its maximum in the 00:00–03:00 UTC interval.', source: 'kp' },
  { id: 'aurora', time: Date.UTC(2024, 4, 11, 8, 20), name: 'Aurora seen from orbit', place: 'Northern United States · Suomi NPP',
    summary: 'VIIRS recorded a bright band of aurora over parts of the northern United States in a single night-time overpass.', source: 'aurora' },
] as const;

// Definitive GFZ Kp, 3-hour intervals beginning at 00:00 UTC on 10 May 2024.
const kpStart = Date.UTC(2024, 4, 10);
const interval = 3 * 3_600_000;
export const stormKp = [2.67, 2.67, 2.33, 2, 3.67, 7.67, 8.67, 8.67, 9, 8.33, 8.33, 9, 8.67, 8.33, 7.67, 7.67].map((value, index) => ({
  start: kpStart + index * interval, end: kpStart + (index + 1) * interval, value,
}));

export const recentKpUrl = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json';
export const readRecentKp = (input: unknown) => {
  if (!Array.isArray(input)) return null;
  let latest: { time: number; value: number } | null = null;
  for (const row of input) {
    const [stamp, rawValue] = Array.isArray(row) ? row : row && typeof row === 'object' ? [row.time_tag, row.Kp] : [];
    if (typeof stamp !== 'string' || (typeof rawValue !== 'string' && typeof rawValue !== 'number')) continue;
    const normalized = stamp.replace(' ', 'T');
    const time = Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized) ? normalized : normalized + 'Z');
    const value = Number(rawValue);
    if (Number.isFinite(time) && String(rawValue).trim() && value >= 0 && value <= 9 && (!latest || time > latest.time)) latest = { time, value };
  }
  return latest;
};
