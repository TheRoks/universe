import { bodyCatalog } from '../data/bodyCatalog';
import { experiences } from '../data/experiences';
import { satelliteFeeds } from './observedEarth';
import { createShareableSceneUrl, getDefaultSceneUrlState, parseSceneUrl } from './sceneUrl';

interface SavedScene {
  href: string;
  timestamp: string;
  name: string;
}

const storageKey = 'orbital-saved-scenes';
const listeners = new Set<() => void>();
let scenes: SavedScene[] | undefined;
let canSync = true;

const parseSavedScene = (value: string): SavedScene | null => {
  const page = new URL(window.location.href);
  let link: URL;
  try {
    link = new URL(value, page);
  } catch {
    return null;
  }
  if (link.origin !== page.origin || link.pathname !== page.pathname) return null;

  const state = parseSceneUrl(link.search);
  if (!state?.date || state.isLive) return null;

  const view = state.viewMode ?? 'solar-system';
  const experience = experiences.find(({ mode }) => mode === view);
  let detail = view === 'solar-system' || view === 'light-travel'
    ? bodyCatalog.find(({ id }) => id === state.focusedBody)?.name
    : undefined;
  if (state.viewOptions?.view === 'world-comparison' && state.viewOptions.worlds) {
    detail = state.viewOptions.worlds.map((world) => bodyCatalog.find(({ id }) => id === world)?.name ?? world).join(' / ');
  } else if (state.viewOptions?.view === 'observed-earth') {
    const satellite = state.viewOptions.satellite;
    detail = satelliteFeeds.find(({ id }) => id === satellite)?.name;
  }
  const name = [experience?.name ?? 'Orbit', detail].filter(Boolean).join(' · ');
  const href = new URL(createShareableSceneUrl({
    ...getDefaultSceneUrlState(),
    ...state,
    date: state.date,
    isPlaying: false,
  }, page.href)).search;
  return { href, timestamp: state.date.toISOString(), name };
};

const read = (): SavedScene[] | undefined => {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(data)) return [];
    const items = data.flatMap((item) => {
      const scene = typeof item === 'string' ? parseSavedScene(item) : null;
      return scene ? [scene] : [];
    });
    return [...new Map(items.map((item) => [item.href, item])).values()];
  } catch {
    return undefined;
  }
};

export const getSavedScenes = () => scenes ??= read() ?? [];

const publish = (next: SavedScene[]) => {
  scenes = next;
  for (const listener of listeners) listener();
};

const syncStorage = (event: StorageEvent) => {
  if (canSync && (event.key === storageKey || event.key === null)) publish(read() ?? getSavedScenes());
};

export const subscribeToSavedScenes = (listener: () => void) => {
  if (listeners.size === 0) window.addEventListener('storage', syncStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', syncStorage);
  };
};

const currentEntries = () => (canSync ? read() : undefined) ?? getSavedScenes();

const write = (entries: SavedScene[]) => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(entries.map(({ href }) => href)));
    canSync = true;
  } catch {
    canSync = false;
  }
  publish(entries);
  return canSync;
};

export const saveScene = (link: string) => {
  const scene = parseSavedScene(link);
  if (!scene) return 'invalid';
  const previous = currentEntries();
  if (previous.some(({ href }) => href === scene.href)) return 'duplicate';
  return write([scene, ...previous]) ? 'saved' : 'temporary';
};

export const removeSavedScene = (href: string) => write(currentEntries().filter((scene) => scene.href !== href));
