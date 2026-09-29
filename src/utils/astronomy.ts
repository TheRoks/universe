import { Body, HelioVector, MakeTime, GeoVector, JupiterMoons } from 'astronomy-engine';
import type { DwarfPlanetData, MoonData } from '../data/bodies';

// 1 AU = ~150 million km
// We'll use a scale where 1 AU = 20 Scene Units
export const AU_SCALE = 20; // Scene units per AU
export const MOON_ORBIT_SCALE = 50; // Reduced from 150 to keep moons closer

// Cache for astronomy calculations to prevent calling astronomy-engine 1000+ times per second
interface PositionCache {
  time: number;
  wallTime: number;
  position: [number, number, number];
}

const planetCache = new Map<Body, PositionCache>();
const moonCache = new Map<string, PositionCache>();
// const THROTTLE_MS = 33; // ~30 FPS update rate for physics - REMOVED to fix jitter

export const getPlanetPosition = (body: Body, date: Date): [number, number, number] => {
  const currentTime = date.getTime();
  const now = performance.now();
  const cached = planetCache.get(body);

  // Return cached position ONLY if asking for the exact same time
  if (cached) {
    const timeDiff = Math.abs(currentTime - cached.time);
    if (timeDiff === 0) return cached.position;
  }

  // Calculate new position
  const time = MakeTime(date);
  const position = HelioVector(body, time);
  const result: [number, number, number] = [
    position.x * AU_SCALE,
    position.y * AU_SCALE,
    position.z * AU_SCALE
  ];

  // Update cache
  planetCache.set(body, { time: currentTime, wallTime: now, position: result });
  return result;
};

export const getMoonPosition = (parentBody: Body, moonData: MoonData, date: Date): [number, number, number] => {
  const cacheKey = `${parentBody}-${moonData.name}`;
  const currentTime = date.getTime();
  const now = performance.now();
  const cached = moonCache.get(cacheKey);

  // Return cached position ONLY if asking for the exact same time
  if (cached) {
    const timeDiff = Math.abs(currentTime - cached.time);
    if (timeDiff === 0) return cached.position;
  }

  // Calculate new position
  const time = MakeTime(date);
  let result: [number, number, number];

  // Precise orbits for Earth's Moon and Jupiter's Galilean moons
  if (parentBody === Body.Earth && moonData.name === 'Moon') {
    const position = GeoVector(Body.Moon, time, true);
    result = [
      position.x * AU_SCALE * MOON_ORBIT_SCALE,
      position.y * AU_SCALE * MOON_ORBIT_SCALE,
      position.z * AU_SCALE * MOON_ORBIT_SCALE
    ];
  } else if (parentBody === Body.Jupiter) {
    const moons = JupiterMoons(time);
    const moon = (moons as unknown as Record<string, { x: number; y: number; z: number }>)[moonData.name.toLowerCase()];
    if (moon) {
      result = [
        moon.x * AU_SCALE * MOON_ORBIT_SCALE,
        moon.y * AU_SCALE * MOON_ORBIT_SCALE,
        moon.z * AU_SCALE * MOON_ORBIT_SCALE
      ];
    } else {
      result = [0, 0, 0];
    }
  } else if (moonData.orbitRadius && moonData.orbitPeriod) {
    // Simplified circular orbit for other moons (Titan, Triton, etc.)
    const days = date.getTime() / (1000 * 60 * 60 * 24);
    const angle = (days / moonData.orbitPeriod) * 2 * Math.PI;
    const radiusAU = moonData.orbitRadius / 149597870.7;
    const x = Math.cos(angle) * radiusAU;
    const z = Math.sin(angle) * radiusAU;
    result = [
      x * AU_SCALE * MOON_ORBIT_SCALE,
      0, // Flat orbit for simplicity
      z * AU_SCALE * MOON_ORBIT_SCALE
    ];
  } else {
    result = [0, 0, 0];
  }

  // Update cache
  moonCache.set(cacheKey, { time: currentTime, wallTime: now, position: result });
  return result;
};


export const getDwarfPlanetPosition = (body: DwarfPlanetData, date: Date): [number, number, number] => {
  if (body.astronomyBody) return getPlanetPosition(body.astronomyBody, date);

  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const j2000Epoch = Date.UTC(2000, 0, 1, 12);
  const daysSinceEpoch = (date.getTime() - j2000Epoch) / millisecondsPerDay;
  const periodDays = body.orbitPeriod * 365.25;
  const angle = (daysSinceEpoch / periodDays) * 2 * Math.PI;
  const radius = body.orbitRadius * AU_SCALE;

  // These entries currently use circular, zero-inclination orbits for illustration.
  return [
    Math.cos(angle) * radius,
    0,
    Math.sin(angle) * radius
  ];
};

export const getOrbitalPeriod = (body: Body): number => {
  // Approximate orbital period in days
  switch (body) {
    case Body.Mercury: return 88;
    case Body.Venus: return 225;
    case Body.Earth: return 365.25;
    case Body.Mars: return 687;
    case Body.Jupiter: return 4333;
    case Body.Saturn: return 10759;
    case Body.Uranus: return 30687;
    case Body.Neptune: return 60190;
    case Body.Pluto: return 247.92065 * 365.25;
    default: return 365;
  }
};
