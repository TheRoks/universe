import { BaryState, Body } from 'astronomy-engine';
import { getMissionSamples, missionFlybys } from '../data/missionReplays';
import { missions } from '../data/missions';
import { secondsPerLightAu } from './flyby';
import { getTrajectoryState, toEquatorial, type VectorAu } from './trajectory';

export const lightTargets = [
  { id: 'sun', name: 'Sun' },
  { id: 'mars', name: 'Mars' },
  { id: 'voyager2', name: 'Voyager 2' },
] as const;

export type LightTarget = (typeof lightTargets)[number]['id'];
type Endpoint = LightTarget | 'earth';
export type SignalAnchor = 'emission' | 'reception';

const voyager = missions.find(({ id }) => id === 'voyager2');
const voyagerSamples = voyager ? getMissionSamples(voyager) : [];
export const voyagerEncounter = Date.parse(missionFlybys.voyager2?.closest ?? '1989-08-25T03:56:36Z');

const bodyIds = { earth: Body.Earth, sun: Body.Sun, mars: Body.Mars };
const position = (id: Endpoint, time: number): VectorAu | null => {
  const date = new Date(time);
  if (id !== 'voyager2') {
    const { x, y, z } = BaryState(bodyIds[id], date);
    return [x, y, z];
  }
  const state = getTrajectoryState(voyagerSamples, date);
  if (!state) return null;
  const [x, y, z] = toEquatorial(state.positionAu);
  const sun = BaryState(Body.Sun, date);
  return [x + sun.x, y + sun.y, z + sun.z];
};

const distance = (a: VectorAu, b: VectorAu) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const solveLightLeg = (fixed: Endpoint, moving: Endpoint, time: number, direction: -1 | 1) => {
  const origin = position(fixed, time);
  if (!origin) return null;
  let arrival = time;
  for (let iteration = 0; iteration < 8; iteration += 1) {
    const endpoint = position(moving, arrival);
    if (!endpoint) return null;
    const separation = distance(origin, endpoint);
    const next = time + direction * separation * secondsPerLightAu * 1000;
    if (Math.abs(next - arrival) < 1) return { time: next, distanceAu: separation };
    arrival = next;
  }
  return null;
};

export const getLightTravel = (target: LightTarget, time: number, anchor: SignalAnchor) => {
  if (!Number.isFinite(time)) return null;
  const backward = anchor === 'reception';
  const leg = backward ? solveLightLeg('earth', target, time, -1) : solveLightLeg(target, 'earth', time, 1);
  if (!leg) return null;
  const emittedAt = backward ? leg.time : time;
  const receivedAt = backward ? time : leg.time;
  const sentFromEarth = solveLightLeg(target, 'earth', emittedAt, -1);
  const past = position(target, emittedAt);
  const current = position(target, receivedAt);
  return {
    emittedAt,
    receivedAt,
    distanceAu: leg.distanceAu,
    oneWayMs: receivedAt - emittedAt,
    roundTripMs: sentFromEarth ? receivedAt - sentFromEarth.time : null,
    displacementKm: past && current ? distance(current, past) * 149_597_870.7 : null,
  };
};
