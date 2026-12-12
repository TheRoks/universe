const gibs = 'https://gibs.earthdata.nasa.gov';
const layer = 'GOES-East_ABI_Band13_Clean_Infrared';
const utc = (timestamp: number) => new Date(timestamp).toISOString().replace('.000Z', 'Z');

export const nasaObservedEarthSource = 'https://worldview.earthdata.nasa.gov/?l=' + layer;
export const cloudDomainUrl = (now: number) =>
  gibs + '/wmts/epsg4326/best/1.0.0/' + layer + '/default/2km/all/' + utc(Math.floor(now / 600_000) * 600_000 - 8 * 3_600_000) + '.xml';

export const cloudFrameUrl = (timestamp: number) => {
  const params = new URLSearchParams({
    SERVICE: 'WMS', VERSION: '1.3.0', REQUEST: 'GetMap', LAYERS: layer, STYLES: '',
    CRS: 'CRS:84', BBOX: '-180,-90,180,90', WIDTH: '1024', HEIGHT: '512',
    FORMAT: 'image/png', TRANSPARENT: 'TRUE', TIME: utc(timestamp),
  });
  return gibs + '/wms/epsg4326/best/wms.cgi?' + params;
};

export const latestCloudFrames = (domains: readonly string[], maximumTime: number, limit = 6) => {
  const times = new Set<number>();
  for (const domain of domains) {
    for (const range of domain.trim().split(',')) {
      const [from, to, interval] = range.trim().split('/');
      const start = Date.parse(from);
      if (!Number.isFinite(start) || start > maximumTime) continue;
      if (!to) {
        times.add(start);
        continue;
      }
      const end = Math.min(Date.parse(to), maximumTime);
      const minutes = /^PT(\d+)M$/.exec(interval)?.[1];
      if (!minutes || !Number.isFinite(end) || end < start) continue;
      const step = Number(minutes) * 60_000;
      if (step <= 0) continue;
      const last = start + Math.floor((end - start) / step) * step;
      for (let timestamp = last, index = 0; index < limit && timestamp >= start; timestamp -= step, index += 1) times.add(timestamp);
    }
  }
  return [...times].sort((a, b) => a - b).slice(-limit);
};
