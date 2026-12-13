import type { LightTarget, SignalAnchor } from './lightTravel';
import { bodyCatalog } from '../data/bodyCatalog';
import type { ViewMode } from '../hooks/useTime';
import { readSceneViewOptions, viewOptionParameters, writeSceneViewOptions, type SceneViewOptions } from './sceneViewOptions';

const viewSlugs = {
  'solar-system': 'orbit',
  'observer-sky': 'sky',
  'augmented-sky': 'augmented-sky',
  'light-travel': 'light-travel',
  'eclipse-replay': 'eclipse-replay',
  'world-comparison': 'world-comparison',
  'jupiter-telescope': 'jupiter-telescope',
  'mars-horizon': 'mars-horizon',
  'lunar-terrain': 'lunar-terrain',
  'observed-earth': 'observed-earth',
  'stellar-neighborhood': 'stellar-neighborhood',
  'apophis-flyby': 'apophis-flyby',
  'planet-visibility': 'planet-visibility',
  'moon-perspectives': 'moon-perspectives',
  'mars-terrain': 'mars-terrain',
  'solar-storm': 'solar-storm',
  'transit-explorer': 'transit-explorer',
} satisfies Record<ViewMode, string>;

const viewBySlug = new Map(Object.entries(viewSlugs).map(([mode, slug]) => [slug, mode as ViewMode]));

interface SceneViewState {
  viewMode?: ViewMode;
  lightTarget?: LightTarget;
  lightAnchor?: SignalAnchor;
  viewOptions?: SceneViewOptions;
}

export interface SceneUrlState extends SceneViewState {
  isLive: boolean;
  date?: Date;
  speed?: number;
  isPlaying?: boolean;
  focusedBody?: string | null;
  isTrueScale?: boolean;
  showLabels?: boolean;
  showConstellations?: boolean;
  showMissionTrajectories?: boolean;
}

export interface CompleteSceneUrlState extends SceneViewState {
  isLive: boolean;
  date: Date;
  speed: number;
  isPlaying: boolean;
  focusedBody: string | null;
  isTrueScale: boolean;
  showLabels: boolean;
  showConstellations: boolean;
  showMissionTrajectories: boolean;
}

const SCENE_PARAMETERS = ['view', 'signal', 'anchor', 'live', 'date', 'rate', 'body', 'play', 'size', 'labels', 'constellations', 'paths'];

const parseBoolean = (value: string | null): boolean | undefined => {
  if (value === '1') return true;
  if (value === '0') return false;
  return undefined;
};

export const parseSceneUrl = (search: string): SceneUrlState | null => {
  const params = new URLSearchParams(search);
  if (!SCENE_PARAMETERS.some((name) => params.has(name))) return null;

  const state: SceneUrlState = { isLive: params.get('live') === '1' };
  const view = viewBySlug.get(params.get('view') ?? '');
  if (view) state.viewMode = view;
  const viewOptions = readSceneViewOptions(view, params);
  if (viewOptions) state.viewOptions = viewOptions;
  if (view === 'light-travel') {
    state.isLive = false;
    state.isPlaying = false;
    const target = params.get('signal');
    state.lightTarget = target === 'mars' || target === 'voyager2' ? target : 'sun';
    state.lightAnchor = params.get('anchor') === 'reception' ? 'reception' : 'emission';
  }
  const dateValue = params.get('date');
  if (dateValue) {
    const date = new Date(dateValue);
    if (Number.isFinite(date.getTime())) state.date = date;
  }

  const rateValue = params.get('rate');
  if (rateValue !== null) {
    const rate = Number(rateValue);
    if (Number.isFinite(rate) && rate >= -365 && rate <= 365) state.speed = rate;
  }

  const bodyValue = params.get('body');
  if (bodyValue !== null) {
    state.focusedBody = bodyValue === 'free'
      ? null
      : bodyCatalog.some((body) => body.id === bodyValue)
        ? bodyValue
        : null;
  }

  const playValue = parseBoolean(params.get('play'));
  if (playValue !== undefined && view !== 'light-travel') state.isPlaying = playValue;

  const sizeValue = params.get('size');
  if (sizeValue === 'physical') state.isTrueScale = true;
  if (sizeValue === 'visual') state.isTrueScale = false;

  const labelsValue = parseBoolean(params.get('labels'));
  if (labelsValue !== undefined) state.showLabels = labelsValue;

  const constellationsValue = parseBoolean(params.get('constellations'));
  if (constellationsValue !== undefined) state.showConstellations = constellationsValue;

  const pathsValue = parseBoolean(params.get('paths'));
  if (pathsValue !== undefined) state.showMissionTrajectories = pathsValue;

  return state;
};

export const createSceneUrl = (state: CompleteSceneUrlState, currentUrl: string): string => {
  const url = new URL(currentUrl);
  for (const name of [...SCENE_PARAMETERS, ...viewOptionParameters]) url.searchParams.delete(name);

  if (state.viewMode && state.viewMode !== 'solar-system') url.searchParams.set('view', viewSlugs[state.viewMode]);
  if (state.viewMode === 'light-travel') {
    url.searchParams.set('signal', state.lightTarget ?? 'sun');
    url.searchParams.set('anchor', state.lightAnchor ?? 'emission');
  }

  if (state.viewOptions && state.viewOptions.view === state.viewMode) writeSceneViewOptions(url.searchParams, state.viewOptions);

  if (state.isLive) url.searchParams.set('live', '1');
  else url.searchParams.set('date', state.date.toISOString());
  url.searchParams.set('rate', String(state.speed));
  url.searchParams.set('body', state.focusedBody ?? 'free');
  if (!state.isLive) url.searchParams.set('play', state.isPlaying ? '1' : '0');
  url.searchParams.set('size', state.isTrueScale ? 'physical' : 'visual');
  url.searchParams.set('labels', state.showLabels ? '1' : '0');
  url.searchParams.set('constellations', state.showConstellations ? '1' : '0');
  url.searchParams.set('paths', state.showMissionTrajectories ? '1' : '0');

  return url.toString();
};

export const getDefaultSceneUrlState = (): CompleteSceneUrlState => ({
  isLive: false,
  date: new Date(),
  speed: 1,
  isPlaying: true,
  focusedBody: null,
  isTrueScale: false,
  showLabels: true,
  showConstellations: false,
  showMissionTrajectories: false
});

export const createShareableSceneUrl = (state: CompleteSceneUrlState, currentUrl: string): string => {
  const url = new URL(currentUrl);
  url.search = '';
  url.hash = '';
  return createSceneUrl(state, url.toString());
};
