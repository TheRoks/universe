import { Body } from 'astronomy-engine';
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
  };
  moons?: MoonData[];
  astronomyBody: Body;
  rotationPeriod: number; // rotation period in Earth hours (for animation)
  // Scientific data for info panel
  mass?: string; // in Earth masses or kg
  diameter?: string; // in km
  surfaceTemp?: string; // in Celsius or Kelvin
  dayLength?: string; // rotation period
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
}

export const planets: PlanetData[] = [
  { id: 'mercury', name: 'Mercury', radius: 2439.7, color: '#A5A5A5', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/mercurymap.jpg', bumpMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/mercurybump.jpg', astronomyBody: Body.Mercury, rotationPeriod: 1407.6, mass: '0.055 Earths', diameter: '4,879 km', surfaceTemp: '-173°C to 427°C', dayLength: '58.6 Earth days', description: 'The smallest planet and closest to the Sun' },
  { id: 'venus', name: 'Venus', radius: 6051.8, color: '#E3BB76', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/venusmap.jpg', bumpMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/venusbump.jpg', atmosphereColor: '#E3BB76', astronomyBody: Body.Venus, rotationPeriod: -5832.5, mass: '0.815 Earths', diameter: '12,104 km', surfaceTemp: '462°C', dayLength: '243 Earth days', description: 'The hottest planet with a thick toxic atmosphere' },
  {
    id: 'earth', name: 'Earth', radius: 6371, color: '#2233FF', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthmap1k.jpg', bumpMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthbump1k.jpg', specularMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthspec1k.jpg', cloudMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/earthcloudmaptrans.jpg', atmosphereColor: '#00aaff', astronomyBody: Body.Earth, rotationPeriod: 24,
    mass: '1 Earth (5.97 × 10²⁴ kg)', diameter: '12,742 km', surfaceTemp: '-88°C to 58°C', dayLength: '24 hours', description: 'Our home planet, the only known world with life',
    moons: [
      { id: 'moon', name: 'Moon', radius: 1737, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' }
    ]
  },
  {
    id: 'mars', name: 'Mars', radius: 3389.5, color: '#E27B58', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/marsmap1k.jpg', bumpMapUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/marsbump1k.jpg', atmosphereColor: '#E27B58', astronomyBody: Body.Mars, rotationPeriod: 24.6,
    mass: '0.107 Earths', diameter: '6,779 km', surfaceTemp: '-87°C to -5°C', dayLength: '24.6 hours', description: 'The Red Planet, target of future human exploration',
    moons: [
      { id: 'phobos', name: 'Phobos', radius: 11.1, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#8B7355', orbitRadius: 9376, orbitPeriod: 0.31891 },
      { id: 'deimos', name: 'Deimos', radius: 6.2, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#A89968', orbitRadius: 23463, orbitPeriod: 1.26244 }
    ]
  },
  {
    id: 'jupiter', name: 'Jupiter', radius: 69911, color: '#C88B3A', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/jupitermap.jpg', astronomyBody: Body.Jupiter, rotationPeriod: 9.9,
    mass: '318 Earths', diameter: '139,820 km', surfaceTemp: '-108°C', dayLength: '9.9 hours', description: 'The largest planet, a gas giant with a Great Red Spot',
    moons: [
      { id: 'io', name: 'Io', radius: 1821, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' },
      { id: 'europa', name: 'Europa', radius: 1560, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' },
      { id: 'ganymede', name: 'Ganymede', radius: 2634, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' },
      { id: 'callisto', name: 'Callisto', radius: 2410, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#ffffff' }
    ]
  },
  {
    id: 'saturn', name: 'Saturn', radius: 58232, color: '#C5AB6E', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/saturnmap.jpg', rings: { innerRadius: 1.2, outerRadius: 2.3, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/saturnringcolor.jpg' }, astronomyBody: Body.Saturn, rotationPeriod: 10.7,
    mass: '95 Earths', diameter: '116,460 km', surfaceTemp: '-139°C', dayLength: '10.7 hours', description: 'Famous for its spectacular ring system',
    moons: [
      { id: 'titan', name: 'Titan', radius: 2574.7, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#F2C46D', orbitRadius: 1221870, orbitPeriod: 15.945 }
    ]
  },
  {
    id: 'uranus', name: 'Uranus', radius: 25362, color: '#4FD0E7', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/uranusmap.jpg', rings: { innerRadius: 1.3, outerRadius: 2, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/uranusringcolour.jpg' }, astronomyBody: Body.Uranus, rotationPeriod: -17.2,
    mass: '14.5 Earths', diameter: '50,724 km', surfaceTemp: '-197°C', dayLength: '17.2 hours', description: 'An ice giant that rotates on its side',
    moons: [
      { id: 'miranda', name: 'Miranda', radius: 235.8, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#C8C8C8', orbitRadius: 129390, orbitPeriod: 1.413 },
      { id: 'ariel', name: 'Ariel', radius: 578.9, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#D0D0D0', orbitRadius: 191020, orbitPeriod: 2.520 },
      { id: 'umbriel', name: 'Umbriel', radius: 584.7, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#A0A0A0', orbitRadius: 266000, orbitPeriod: 4.144 },
      { id: 'titania', name: 'Titania', radius: 788.4, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#E8E8E8', orbitRadius: 435910, orbitPeriod: 8.706 },
      { id: 'oberon', name: 'Oberon', radius: 761.4, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#D8D8D8', orbitRadius: 583520, orbitPeriod: 13.463 }
    ]
  },
  {
    id: 'neptune', name: 'Neptune', radius: 24622, color: '#5B5DDF', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/neptunemap.jpg', astronomyBody: Body.Neptune, rotationPeriod: 16,
    mass: '17 Earths', diameter: '49,244 km', surfaceTemp: '-201°C', dayLength: '16 hours', description: 'The windiest planet in the solar system',
    moons: [
      { id: 'triton', name: 'Triton', radius: 1353.4, textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', color: '#D1E7E7', orbitRadius: 354759, orbitPeriod: -5.877 }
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
  moons?: MoonData[];
  // Scientific data for info panel
  mass?: string;
  diameter?: string;
  surfaceTemp?: string;
  dayLength?: string;
  description?: string;
}

export const dwarfPlanets: DwarfPlanetData[] = [
  { id: 'ceres', name: 'Ceres', radius: 469.7, color: '#9B9B9B', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', orbitRadius: 2.77, orbitPeriod: 4.6, mass: '0.00016 Earths', diameter: '939 km', surfaceTemp: '-38°C to -105°C', dayLength: '9 hours', description: 'The largest object in the asteroid belt' },
  { id: 'eris', name: 'Eris', radius: 1163, color: '#E8E8E8', textureUrl: 'https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/moonmap1k.jpg', orbitRadius: 67.7, orbitPeriod: 559, mass: '0.0028 Earths', diameter: '2,326 km', surfaceTemp: '-231°C', dayLength: '25.9 hours', description: 'One of the most distant known dwarf planets' }
];
