import { Body } from 'astronomy-engine';
import { dwarfPlanets, planets, type PhysicalProperties } from './bodies';
import { missions } from './missions';
import { smallBodies } from './smallBodies';

export type CatalogBodyKind = 'star' | 'planet' | 'moon' | 'dwarf-planet' | 'comet' | 'spacecraft';

export interface CatalogBody {
  id: string;
  name: string;
  kind: CatalogBodyKind;
  color: string;
  parentId?: string;
  parentName?: string;
  physicalProperties?: PhysicalProperties;
  description?: string;
  moonNames?: string[];
  motionModel: string;
  dataSourceNote: string;
  sourceUrl?: string;
  validityNote?: string;
  coordinateFrame?: string;
}

const sun: CatalogBody = {
  id: 'sun',
  name: 'Sun',
  kind: 'star',
  color: '#ffdd88',
  physicalProperties: {
    meanRadius: { value: 695700, unit: 'km', sourceUrl: 'https://science.nasa.gov/universe/glossary/', sourceNote: 'NASA glossary value for the solar radius.' },
    meanDiameter: { value: 1391400, unit: 'km', sourceUrl: 'https://science.nasa.gov/universe/glossary/', sourceNote: 'Twice the NASA glossary solar radius.' }
  },
  description: 'The star at the center of our solar system.',
  motionModel: 'Fixed at the origin of this Sun-centered scene.',
  dataSourceNote: 'Scene size is an illustration; the detail values link to NASA’s approximate solar radius.'
};

const planetBodies: CatalogBody[] = planets.map((planet) => ({
  id: planet.id,
  name: planet.name,
  kind: 'planet',
  color: planet.color,
  physicalProperties: planet.physicalProperties,
  description: planet.description,
  moonNames: planet.moons?.map((moon) => moon.name),
  motionModel: 'Sun-relative position from Astronomy Engine.',
  dataSourceNote: 'Positions use Astronomy Engine. Physical values link to JPL and NASA source tables in each metric.'
}));

const moonFactSheet = 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html';

const moonBodies: CatalogBody[] = planets.flatMap((planet) =>
  (planet.moons ?? []).map((moon) => ({
    id: moon.id,
    name: moon.name,
    kind: 'moon' as const,
    color: moon.color,
    parentId: planet.id,
    parentName: planet.name,
    physicalProperties: {
      meanRadius: { value: moon.radius, unit: 'km', sourceUrl: moon.radiusSourceUrl ?? 'https://ssd.jpl.nasa.gov/sats/phys_par/' },
      meanDiameter: { value: moon.radius * 2, unit: 'km', sourceUrl: moon.radiusSourceUrl ?? 'https://ssd.jpl.nasa.gov/sats/phys_par/', sourceNote: 'Twice the configured mean radius.' },
      ...(moon.id === 'moon' && {
        mass: { value: 7.346e22, unit: 'kg' as const, sourceUrl: moonFactSheet },
        siderealRotation: { value: 655.7, unit: 'h' as const, sourceUrl: moonFactSheet },
      })
    },
    motionModel: planet.astronomyBody === Body.Earth && moon.name === 'Moon'
      ? 'Geocentric position from Astronomy Engine; scene orbit is enlarged 50×.'
      : planet.astronomyBody === Body.Jupiter
        ? 'Jupiter moon position from Astronomy Engine; scene orbit is enlarged 50×.'
        : 'Illustrative circular, flat orbit; scene orbit is enlarged 50×.',
    dataSourceNote: 'The displayed mean radius and diameter link to the JPL satellite physical-parameter table. Several moon orbits are simplified for display.'
  }))
);

const dwarfPlanetBodies: CatalogBody[] = dwarfPlanets.map((planet) => {
  const source = smallBodies.find((body) => body.id === planet.id);
  return {
  id: planet.id,
  name: planet.name,
  kind: 'dwarf-planet',
  color: planet.color,
  physicalProperties: planet.physicalProperties,
  description: planet.description,
  motionModel: source?.motionModel ?? 'Illustrative circular orbit with zero inclination and J2000 phase.',
  dataSourceNote: source?.dataSourceNote ?? 'Configured average distance and period are stored in the project catalog; orbital elements are not yet sourced here.',
  sourceUrl: source?.sourceUrl,
  validityNote: source?.validFrom && source.validThrough
    ? `Sampled positions available ${source.validFrom} through ${source.validThrough}.`
    : undefined,
  coordinateFrame: source?.frame
  };
});

const cometBodies: CatalogBody[] = smallBodies.filter((body) => body.kind === 'comet').map((body) => ({
  id: body.id,
  name: body.name,
  kind: 'comet',
  color: '#d8d6bb',
  physicalProperties: body.physicalProperties,
  description: body.description,
  motionModel: body.motionModel,
  dataSourceNote: body.dataSourceNote,
  sourceUrl: body.sourceUrl,
  validityNote: body.validFrom && body.validThrough
    ? `Sampled positions available ${body.validFrom} through ${body.validThrough}. ${body.interpolationNote ?? ''}`
    : undefined,
  coordinateFrame: body.frame
}));

const spacecraftBodies: CatalogBody[] = missions.map((mission) => ({
  id: mission.id,
  name: mission.name,
  kind: 'spacecraft',
  color: mission.id === 'perseverance' ? '#ff8866' : '#79d4ff',
  description: mission.description,
  motionModel: mission.interpolationNote,
  dataSourceNote: mission.sourceRevision,
  sourceUrl: mission.trajectorySourceUrl,
  validityNote: `Position samples ${mission.validFrom} through ${mission.validThrough}; sampled every ${mission.sampleCadence}. ${mission.status === 'ended' ? 'Mission ended.' : ''}`,
  coordinateFrame: mission.frame
}));

export const bodyCatalog: CatalogBody[] = [
  sun,
  ...planetBodies,
  ...moonBodies,
  ...dwarfPlanetBodies,
  ...cometBodies,
  ...spacecraftBodies
];

const bodyById = new Map(bodyCatalog.map((body) => [body.id, body]));

export const getCatalogBody = (id: string): CatalogBody | undefined =>
  bodyById.get(id);

export const getCatalogBodyLabel = (body: CatalogBody): string =>
  body.kind === 'moon' && body.parentName
    ? body.name + ' (' + body.parentName + ')'
    : body.name;

export const getCatalogKindLabel = (kind: CatalogBodyKind): string => {
  switch (kind) {
    case 'star': return 'Star';
    case 'planet': return 'Planet';
    case 'moon': return 'Moon';
    case 'dwarf-planet': return 'Dwarf planet';
    case 'comet': return 'Comet';
    case 'spacecraft': return 'Spacecraft';
  }
};
