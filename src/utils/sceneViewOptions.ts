import { bodyCatalog } from '../data/bodyCatalog';
import type { ViewMode } from '../hooks/useTime';
import { satelliteFeeds, type SatelliteFeed } from './observedEarth';
import type { StellarView } from './starDepth';
import type { ComparisonMetric } from './worldComparison';

export type SceneViewOptions =
  | { view: 'world-comparison'; worlds?: readonly [string, string]; metric?: ComparisonMetric; withEarth?: boolean }
  | { view: 'stellar-neighborhood'; layout?: StellarView; star?: string }
  | { view: 'observed-earth'; satellite?: SatelliteFeed['id']; opacity?: number };

export const viewOptionParameters = ['worlds', 'metric', 'earthRef', 'stars', 'star', 'satellite', 'opacity'];

const comparableWorlds = new Set(
  bodyCatalog.filter(({ physicalProperties }) => physicalProperties?.meanRadius).map(({ id }) => id),
);

const comparisonPair = (raw: string | null): readonly [string, string] | undefined => {
  const values = raw?.split(',');
  if (values?.length !== 2) return undefined;
  const [left, right] = values;
  if (left !== right && comparableWorlds.has(left) && comparableWorlds.has(right)) return [left, right];
  return undefined;
};

export const readSceneViewOptions = (view: ViewMode | undefined, params: URLSearchParams): SceneViewOptions | undefined => {
  if (view === 'world-comparison') {
    const worlds = comparisonPair(params.get('worlds'));
    const rawMetric = params.get('metric');
    const metric = rawMetric === 'diameter' || rawMetric === 'gravity' || rawMetric === 'day' ? rawMetric : undefined;
    const earth = params.get('earthRef');
    const withEarth = earth === '1' ? true : earth === '0' ? false : undefined;
    if (worlds || metric || withEarth !== undefined) return { view, worlds, metric, withEarth };
  }
  if (view === 'stellar-neighborhood') {
    const rawLayout = params.get('stars');
    const layout = rawLayout === 'pattern' || rawLayout === 'depth' || rawLayout === 'nearby' ? rawLayout : undefined;
    const rawStar = params.get('star') ?? '';
    const format = layout === 'nearby' ? /^Gaia DR3 \d{1,19}$/ : /^HIP \d{1,6}$/;
    const star = format.test(rawStar) ? rawStar : undefined;
    if (layout || star) return { view, layout, star };
  }
  if (view === 'observed-earth') {
    const satellite = satelliteFeeds.find(({ id }) => params.get('satellite') === id)?.id;
    const rawOpacity = params.get('opacity')?.trim();
    const value = Number(rawOpacity);
    const opacity = rawOpacity && Number.isFinite(value) && value >= 0 && value <= 1 ? value : undefined;
    if (satellite || opacity !== undefined) return { view, satellite, opacity };
  }
  return undefined;
};

export const writeSceneViewOptions = (params: URLSearchParams, options: SceneViewOptions) => {
  switch (options.view) {
    case 'world-comparison':
      if (options.worlds) params.set('worlds', options.worlds.join(','));
      if (options.metric) params.set('metric', options.metric);
      if (options.withEarth !== undefined) params.set('earthRef', options.withEarth ? '1' : '0');
      break;
    case 'stellar-neighborhood':
      if (options.layout) params.set('stars', options.layout);
      if (options.star) params.set('star', options.star);
      break;
    case 'observed-earth':
      if (options.satellite) params.set('satellite', options.satellite);
      if (options.opacity !== undefined) params.set('opacity', String(options.opacity));
      break;
  }
};
