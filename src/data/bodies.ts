import { Body } from 'astronomy-engine';

export interface ScientificValue {
  value: number;
  unit: 'km' | 'kg' | '°C' | 'h';
  sourceUrl: string;
  sourceNote?: string;
}

export interface PhysicalProperties {
  meanRadius?: ScientificValue;
  meanDiameter?: ScientificValue;
  mass?: ScientificValue;
  meanTemperature?: ScientificValue;
  siderealRotation?: ScientificValue;
  approximateDiameter?: ScientificValue;
}

const JPL_PHYSICAL_PARAMETERS = 'https://ssd.jpl.nasa.gov/planets/phys_par.html';
const JPL_SATELLITE_PARAMETERS = 'https://ssd.jpl.nasa.gov/sats/phys_par/sep.html';
const NASA_TEMPERATURES = 'https://science.nasa.gov/resource/solar-system-temperatures/';
const value = (amount: number, unit: ScientificValue['unit'], sourceUrl: string, sourceNote?: string): ScientificValue => ({
  value: amount,
  unit,
  sourceUrl,
  sourceNote
});

export interface PlanetData {
  id: string;
  name: string;
  radius: number; // in km
  color: string;
  textureUrl: string;
  bumpMapUrl?: string;
  specularMapUrl?: string;
  cloudMapUrl?: string;
  atmosphereColor?: string;
  rings?: {
    innerRadius: number;
    outerRadius: number;
    textureUrl: string;
    maskUrl: string;
  };
  moons?: MoonData[];
  astronomyBody: Body;
  rotationPeriod: number; // rotation period in Earth hours (for animation)
  physicalProperties: PhysicalProperties;
  description?: string;
}

export interface MoonData {
  id: string;
  name: string;
  radius: number; // km
  textureUrl: string;
  color: string;
  orbitRadius?: number; // km, for simplified calculation
  orbitPeriod?: number; // days, for simplified calculation
  radiusSourceUrl?: string;
}

export const planets: PlanetData[] = [
  { id: 'mercury', name: 'Mercury', radius: 2439.4, color: '#A5A5A5', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/mercurymap.jpg', bumpMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/mercurybump.jpg', astronomyBody: Body.Mercury, rotationPeriod: 1407.6, description: 'The smallest planet and closest to the Sun', physicalProperties: { meanRadius: value(2439.4, 'km', JPL_PHYSICAL_PARAMETERS), meanDiameter: value(4878.8, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius.'), mass: value(0.330103e24, 'kg', JPL_PHYSICAL_PARAMETERS), meanTemperature: value(167, '°C', NASA_TEMPERATURES), siderealRotation: value(58.6462 * 24, 'h', JPL_PHYSICAL_PARAMETERS) } },
  { id: 'venus', name: 'Venus', radius: 6051.8, color: '#E3BB76', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/venusmap.jpg', bumpMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/venusbump.jpg', atmosphereColor: '#E3BB76', astronomyBody: Body.Venus, rotationPeriod: -5832.5, description: 'The hottest planet with a thick toxic atmosphere', physicalProperties: { meanRadius: value(6051.8, 'km', JPL_PHYSICAL_PARAMETERS), meanDiameter: value(12103.6, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius.'), mass: value(4.86731e24, 'kg', JPL_PHYSICAL_PARAMETERS), meanTemperature: value(464, '°C', NASA_TEMPERATURES), siderealRotation: value(-243.018 * 24, 'h', JPL_PHYSICAL_PARAMETERS) } },
  {
    id: 'earth', name: 'Earth', radius: 6371, color: '#2233FF', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthmap1k.jpg', bumpMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthbump1k.jpg', specularMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthspec1k.jpg', cloudMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthcloudmaptrans.jpg', atmosphereColor: '#00aaff', astronomyBody: Body.Earth, rotationPeriod: 24,
    physicalProperties: { meanRadius: value(6371.0084, 'km', JPL_PHYSICAL_PARAMETERS), meanDiameter: value(12742.0168, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius.'), mass: value(5.97217e24, 'kg', JPL_PHYSICAL_PARAMETERS), meanTemperature: value(15, '°C', NASA_TEMPERATURES), siderealRotation: value(0.99726968 * 24, 'h', JPL_PHYSICAL_PARAMETERS) },
    description: 'Our home planet, the only known world with life',
    moons: [
      { id: 'moon', name: 'Moon', radius: 1737.4, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' }
    ]
  },
  {
    id: 'mars', name: 'Mars', radius: 3389.5, color: '#E27B58', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/marsmap1k.jpg', bumpMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/marsbump1k.jpg', atmosphereColor: '#E27B58', astronomyBody: Body.Mars, rotationPeriod: 24.6,
    physicalProperties: { meanRadius: value(3389.5, 'km', JPL_PHYSICAL_PARAMETERS), meanDiameter: value(6779, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius.'), mass: value(0.641691e24, 'kg', JPL_PHYSICAL_PARAMETERS), meanTemperature: value(-65, '°C', NASA_TEMPERATURES), siderealRotation: value(1.02595676 * 24, 'h', JPL_PHYSICAL_PARAMETERS) },
    description: 'The Red Planet, target of future human exploration',
    moons: [
      { id: 'phobos', name: 'Phobos', radius: 11.1, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#8B7355', orbitRadius: 9376, orbitPeriod: 0.31891 },
      { id: 'deimos', name: 'Deimos', radius: 6.2, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#A89968', orbitRadius: 23463, orbitPeriod: 1.26244 }
    ]
  },
  {
    id: 'jupiter', name: 'Jupiter', radius: 69911, color: '#C88B3A', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/jupitermap.jpg', astronomyBody: Body.Jupiter, rotationPeriod: 9.9,
    physicalProperties: { meanRadius: value(69911, 'km', JPL_PHYSICAL_PARAMETERS), meanDiameter: value(139822, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius.'), mass: value(1898.125e24, 'kg', JPL_PHYSICAL_PARAMETERS), meanTemperature: value(-110, '°C', NASA_TEMPERATURES, 'For giant planets this is an atmospheric level at pressure equal to Earth sea level.'), siderealRotation: value(0.41354 * 24, 'h', JPL_PHYSICAL_PARAMETERS) },
    description: 'The largest planet, a gas giant with a Great Red Spot',
    moons: [
      { id: 'io', name: 'Io', radius: 1821.49, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' },
      { id: 'europa', name: 'Europa', radius: 1560.8, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' },
      { id: 'ganymede', name: 'Ganymede', radius: 2631.2, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' },
      { id: 'callisto', name: 'Callisto', radius: 2410.3, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' }
    ]
  },
  {
    id: 'saturn', name: 'Saturn', radius: 58232, color: '#C5AB6E', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/saturnmap.jpg', rings: { innerRadius: 1.2, outerRadius: 2.3, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/saturnringcolor.jpg', maskUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/saturnringpattern.gif' }, astronomyBody: Body.Saturn, rotationPeriod: 10.7,
    physicalProperties: { meanRadius: value(58232, 'km', JPL_PHYSICAL_PARAMETERS), meanDiameter: value(116464, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius.'), mass: value(568.317e24, 'kg', JPL_PHYSICAL_PARAMETERS), meanTemperature: value(-140, '°C', NASA_TEMPERATURES, 'For giant planets this is an atmospheric level at pressure equal to Earth sea level.'), siderealRotation: value(0.44401 * 24, 'h', JPL_PHYSICAL_PARAMETERS) },
    description: 'Famous for its spectacular ring system',
    moons: [
      { id: 'titan', name: 'Titan', radius: 2574.76, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#F2C46D', orbitRadius: 1221870, orbitPeriod: 15.945 }
    ]
  },
  {
    id: 'uranus', name: 'Uranus', radius: 25362, color: '#4FD0E7', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/uranusmap.jpg', rings: { innerRadius: 1.3, outerRadius: 2, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/uranusringcolour.jpg', maskUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/uranusringtrans.gif' }, astronomyBody: Body.Uranus, rotationPeriod: -17.2,
    physicalProperties: { meanRadius: value(25362, 'km', JPL_PHYSICAL_PARAMETERS), meanDiameter: value(50724, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius.'), mass: value(86.8099e24, 'kg', JPL_PHYSICAL_PARAMETERS), meanTemperature: value(-195, '°C', NASA_TEMPERATURES, 'For giant planets this is an atmospheric level at pressure equal to Earth sea level.'), siderealRotation: value(-0.71833 * 24, 'h', JPL_PHYSICAL_PARAMETERS) },
    description: 'An ice giant that rotates on its side',
    moons: [
      { id: 'miranda', name: 'Miranda', radius: 235.8, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#C8C8C8', orbitRadius: 129390, orbitPeriod: 1.413 },
      { id: 'ariel', name: 'Ariel', radius: 578.9, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#D0D0D0', orbitRadius: 191020, orbitPeriod: 2.520 },
      { id: 'umbriel', name: 'Umbriel', radius: 584.7, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#A0A0A0', orbitRadius: 266000, orbitPeriod: 4.144 },
      { id: 'titania', name: 'Titania', radius: 788.9, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#E8E8E8', orbitRadius: 435910, orbitPeriod: 8.706 },
      { id: 'oberon', name: 'Oberon', radius: 761.4, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#D8D8D8', orbitRadius: 583520, orbitPeriod: 13.463 }
    ]
  },
  {
    id: 'neptune', name: 'Neptune', radius: 24622, color: '#5B5DDF', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/neptunemap.jpg', astronomyBody: Body.Neptune, rotationPeriod: 16,
    physicalProperties: { meanRadius: value(24622, 'km', JPL_PHYSICAL_PARAMETERS), meanDiameter: value(49244, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius.'), mass: value(102.4092e24, 'kg', JPL_PHYSICAL_PARAMETERS), meanTemperature: value(-200, '°C', NASA_TEMPERATURES, 'For giant planets this is an atmospheric level at pressure equal to Earth sea level.'), siderealRotation: value(0.67125 * 24, 'h', JPL_PHYSICAL_PARAMETERS) },
    description: 'The windiest planet in the solar system',
    moons: [
      { id: 'triton', name: 'Triton', radius: 1352.6, radiusSourceUrl: JPL_SATELLITE_PARAMETERS, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#D1E7E7', orbitRadius: 354759, orbitPeriod: -5.877 }
    ]
  }
];

// Dwarf planets without astronomy-engine support (using simplified orbits)
export interface DwarfPlanetData {
  id: string;
  name: string;
  radius: number; // km
  color: string;
  textureUrl: string;
  bumpMapUrl?: string;
  orbitRadius: number; // AU
  orbitPeriod: number; // years
  astronomyBody?: Body;
  moons?: MoonData[];
  physicalProperties: PhysicalProperties;
  description?: string;
}

export const dwarfPlanets: DwarfPlanetData[] = [
  { id: 'ceres', name: 'Ceres', radius: 469.7, color: '#9B9B9B', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', orbitRadius: 2.77, orbitPeriod: 4.6, description: 'The largest object in the asteroid belt', physicalProperties: { meanRadius: value(469.7, 'km', JPL_PHYSICAL_PARAMETERS), meanDiameter: value(939.4, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius.'), mass: value(938.416e18, 'kg', JPL_PHYSICAL_PARAMETERS), siderealRotation: value(0.37809042 * 24, 'h', JPL_PHYSICAL_PARAMETERS) } },
  { id: 'pluto', name: 'Pluto', radius: 1188.3, color: '#B6A58F', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', orbitRadius: 39.48, orbitPeriod: 247.92065, astronomyBody: Body.Pluto, description: 'A dwarf planet with an eccentric, tilted orbit beyond Neptune', physicalProperties: { meanRadius: value(1188.3, 'km', JPL_PHYSICAL_PARAMETERS, 'JPL lists an uncertainty of ±1.6 km.'), meanDiameter: value(2376.6, 'km', JPL_PHYSICAL_PARAMETERS, 'Twice the JPL mean radius; radius uncertainty is ±1.6 km.'), mass: value(13024.6e18, 'kg', JPL_PHYSICAL_PARAMETERS, 'JPL lists an uncertainty of ±6 × 10^18 kg.'), meanTemperature: value(-225, '°C', NASA_TEMPERATURES), siderealRotation: value(-6.3872 * 24, 'h', JPL_PHYSICAL_PARAMETERS) } },
  { id: 'eris', name: 'Eris', radius: 1200, color: '#E8E8E8', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', orbitRadius: 67.7, orbitPeriod: 559, description: 'One of the most distant known dwarf planets', physicalProperties: { meanRadius: value(1200, 'km', JPL_PHYSICAL_PARAMETERS, 'JPL lists an uncertainty of ±50 km.'), meanDiameter: value(2400, 'km', JPL_PHYSICAL_PARAMETERS, 'JPL lists an uncertainty of ±100 km.'), mass: value(16600e18, 'kg', JPL_PHYSICAL_PARAMETERS, 'JPL lists an uncertainty of ±200 × 10^18 kg.'), siderealRotation: value(1.079 * 24, 'h', JPL_PHYSICAL_PARAMETERS) } }
];
