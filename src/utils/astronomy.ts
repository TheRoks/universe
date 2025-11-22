import { Body, HelioVector, MakeTime, GeoVector, JupiterMoons } from 'astronomy-engine';
import type { MoonData } from '../data/bodies';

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
const THROTTLE_MS = 33; // ~30 FPS update rate for physics

export const getPlanetPosition = (body: Body, date: Date): [number, number, number] => {
  const currentTime = date.getTime();
  const now = performance.now();
  const cached = planetCache.get(body);

  // Return cached position if calculated recently (throttling)
  // BUT only if the requested time is close to the cached time.
  // If the requested time is significantly different (e.g. orbit calculation), we must recalculate.
  if (cached) {
    const timeDiff = Math.abs(currentTime - cached.time);
    // If asking for the exact same time, return cached
    if (timeDiff === 0) return cached.position;

    // If asking for a time close to cached (animation loop) AND we are throttled, return cached
    // We use 1 hour (3600000ms) as the threshold for "close" - orbits step by days
    if (timeDiff < 3600000 && (now - cached.wallTime) < THROTTLE_MS) {
      return cached.position;
    }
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

  // Return cached position if calculated recently (throttling)
  if (cached && (now - cached.wallTime) < THROTTLE_MS) {
    return cached.position;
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
    default: return 365;
  }
};
