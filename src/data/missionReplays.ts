import { missions, voyager2NeptuneFlyby } from './missions';
import type { MissionTrajectoryData } from './missions';
import flybySamples from './flybySamples.json' with { type: 'json' };
import type { TrajectorySample } from '../utils/trajectory';

interface Flyby {
  title: string;
  bodyName: string;
  bodyRadiusKm: number;
  color: string;
  closest: string;
  reportedDistance: string;
  description: string;
  reference: string;
  spacecraft: readonly TrajectorySample[];
  target: readonly TrajectorySample[];
}

const samples = (items: { date: string; positionAu: number[] }[]): TrajectorySample[] =>
  items.map(({ date, positionAu: [x, y, z] }) => ({ date, positionAu: [x, y, z] }));

const voyagerReference = 'https://nssdc.gsfc.nasa.gov/planetary/voyager-periapse.html';
export const missionFlybys: Partial<Record<MissionTrajectoryData['id'], Flyby>> = {
  voyager1: {
    title: 'Voyager 1 at Jupiter', bodyName: 'Jupiter', bodyRadiusKm: 71_398, color: '#dfa88c',
    closest: '1979-03-05T12:05:26Z', reportedDistance: '4.89 Jupiter radii from center',
    description: 'Voyager 1 passed Jupiter before continuing through its system of moons.',
    reference: voyagerReference,
    spacecraft: samples(flybySamples.voyager1.spacecraft), target: samples(flybySamples.voyager1.target),
  },
  voyager2: {
    title: 'Voyager 2 at Neptune', bodyName: 'Neptune', bodyRadiusKm: 24_760, color: '#719ff4',
    closest: voyager2NeptuneFlyby, reportedDistance: '1.18 Neptune radii from center',
    description: 'Neptune’s gravity bent the trajectory toward Triton.',
    reference: voyagerReference,
    spacecraft: samples(flybySamples.voyager2.spacecraft), target: samples(flybySamples.voyager2.target),
  },
  cassini: {
    title: 'Cassini at Titan', bodyName: 'Titan', bodyRadiusKm: 2_575, color: '#f1ca83',
    closest: '2004-10-26T15:30:05Z', reportedDistance: '1,174 km above Titan',
    description: 'Cassini sampled Titan’s upper atmosphere during this close pass.',
    reference: 'https://pds.nasa.gov/data/pds4/misc/document_cassini/TITAN_NEUTRALS_UG_ITAR_SEP2011.PDF#page=32',
    spacecraft: samples(flybySamples.cassini.spacecraft), target: samples(flybySamples.cassini.target),
  },
};

// Insert the hourly flyby vectors into the broad mission paths before interpolation.
const enrichedTrajectories = new Map(missions.map((mission) => {
  const flyby = missionFlybys[mission.id];
  if (!flyby) return [mission.id, mission.samples] as const;
  const byTime = new Map([...mission.samples, ...flyby.spacecraft].map((sample) => [Date.parse(sample.date), sample]));
  return [mission.id, [...byTime.entries()].sort(([first], [second]) => first - second).map(([, sample]) => sample)] as const;
}));

export const getMissionSamples = (mission: MissionTrajectoryData) => enrichedTrajectories.get(mission.id) ?? mission.samples;
