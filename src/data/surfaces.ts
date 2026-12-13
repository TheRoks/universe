const textures = `${import.meta.env?.BASE_URL ?? '/'}textures/`;

export const surfaceMaps = {
  earth: `${textures}earth-blue-marble.webp`,
  earthClose: `${textures}earth-blue-marble-close.webp`,
  moon: `${textures}moon-lroc.webp`,
  moonClose: `${textures}moon-lroc-close.webp`,
  moonRelief: `${textures}moon-lola.jpg`,
};

export const solarScopeSource = 'https://www.solarsystemscope.com/textures/';
export const legacyMapSource = 'https://github.com/jeromeetienne/threex.planets/tree/3de707594b1178ba32c62199bf29efdf90f59cf0/images';
export const orbitMap = (name: string) => `${textures}orbit/${name}.webp`;

export const lunarLandmarks = [
  { id: 'tycho', name: 'Tycho', latitude: -43.31, longitude: -11.36, description: 'A young impact crater with a bright ray system.' },
  { id: 'copernicus', name: 'Copernicus', latitude: 9.62, longitude: -20.08, description: 'A prominent crater with terraced walls and central peaks.' },
  { id: 'mare-imbrium', name: 'Mare Imbrium', latitude: 32.8, longitude: -15.6, description: 'A broad impact basin filled with dark volcanic plains.' },
] as const;

export const saturnRings = [
  { id: 'c', name: 'C ring', inner: 74_658, outer: 91_975, color: '#968675' },
  { id: 'b', name: 'B ring', inner: 91_975, outer: 117_507, color: '#e5c290' },
  { id: 'cassini', name: 'Cassini Division', inner: 117_507, outer: 122_340, color: '#465367' },
  { id: 'a', name: 'A ring', inner: 122_340, outer: 136_780, color: '#c4aa8e' },
] as const;
