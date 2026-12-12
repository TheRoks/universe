import { type RefObject, useEffect, useRef } from 'react';
import type { TrackingCameraControls } from './TrackingCameraControls';
import { useFrame, useThree } from '@react-three/fiber';
import { useTime } from '../../hooks/useTime';
import { dwarfPlanets, planets } from '../../data/bodies';
import { getDwarfPlanetPosition, getMoonPosition, getPlanetPosition, AU_SCALE } from '../../utils/astronomy';
import { getMissionSamples } from '../../data/missionReplays';
import { missions } from '../../data/missions';
import { smallBodies } from '../../data/smallBodies';
import { getTrajectoryState, toEquatorial } from '../../utils/trajectory';
import * as THREE from 'three';
import { lunarLandmarks } from '../../data/surfaces';
import { Body } from 'astronomy-engine';
import { mapDirection, setPlanetOrientation } from '../../utils/planetOrientation';

interface CameraControllerProps {
  controlsRef: RefObject<TrackingCameraControls | null>;
}

const moons = planets.flatMap((planet) =>
  (planet.moons ?? []).map((moon) => ({ moon, parent: planet }))
);

const renderRadius = (radiusKm: number, isTrueScale: boolean): number =>
  isTrueScale
    ? (radiusKm / 149600000) * AU_SCALE
    : radiusKm * 0.00002;

const NORTH = new THREE.Vector3(0, 0, 1);
const resolveFocusRadius = (id: string, date: Date, isTrueScale: boolean, position: THREE.Vector3): number | null => {
  if (id === 'sun') {
    const radius = isTrueScale ? renderRadius(695700, true) : 2;
    position.set(0, 0, 0);
    return radius * 1.15;
  }

  const planet = planets.find((item) => item.id === id);
  if (planet) {
    const [x, y, z] = getPlanetPosition(planet.astronomyBody, date);
    const viewRadius = renderRadius(planet.radius, isTrueScale) * (planet.rings?.outerRadius ?? 1);
    position.set(x, y, z);
    return viewRadius;
  }

  const moonEntry = moons.find((item) => item.moon.id === id);
  if (moonEntry) {
    const [parentX, parentY, parentZ] = getPlanetPosition(moonEntry.parent.astronomyBody, date);
    const [moonX, moonY, moonZ] = getMoonPosition(moonEntry.parent.astronomyBody, moonEntry.moon, date);
    const radius = renderRadius(moonEntry.moon.radius, isTrueScale);
    position.set(parentX + moonX, parentY + moonY, parentZ + moonZ);
    return radius;
  }

  const dwarfPlanet = dwarfPlanets.find((item) => item.id === id);
  if (dwarfPlanet) {
    const [x, y, z] = getDwarfPlanetPosition(dwarfPlanet, date);
    const radius = renderRadius(dwarfPlanet.radius, isTrueScale);
    position.set(x, y, z);
    return radius;
  }

  const mission = missions.find((item) => item.id === id);
  const samples = mission ? getMissionSamples(mission) : smallBodies.find((item) => item.id === id)?.samples;
  if (samples) {
    const state = getTrajectoryState(samples, date);
    if (!state) return null;
    position.set(...toEquatorial(state.positionAu)).multiplyScalar(AU_SCALE);
    return 0.28;
  }

  return null;
};

const createFlight = () => ({
  phase: 'pending' as 'pending' | 'flight' | 'follow',
  elapsed: 0,
  duration: 1.65,
  startTarget: new THREE.Vector3(),
  startDirection: new THREE.Vector3(),
  endDirection: new THREE.Vector3(),
  rotation: new THREE.Quaternion(),
  turn: new THREE.Quaternion(),
  planetOrientation: new THREE.Quaternion(),
  startDistance: 1,
  endDistance: 1,
  target: new THREE.Vector3(),
  minDistance: 0.000001,
  previousTarget: new THREE.Vector3(),
  lookAt: new THREE.Vector3(),
  position: new THREE.Vector3(),
  movement: new THREE.Vector3(),
});

export const CameraController = ({ controlsRef }: CameraControllerProps) => {
  const { focusedBody, timeRef, isTrueScale, observerLocation, lunarLandmark, venusEarthView, setVenusEarthView, simulationTimeRevision } = useTime();
  const city = focusedBody === 'earth' && observerLocation?.name ? observerLocation : null;
  const landmark = focusedBody === 'moon' ? lunarLandmarks.find(({ id }) => id === lunarLandmark) : undefined;
  const alignVenus = focusedBody === 'venus' && venusEarthView;
  const chartDateRevision = city || alignVenus ? simulationTimeRevision : null;
  const { width, height } = useThree((state) => state.size);
  const flight = useRef<ReturnType<typeof createFlight> | null>(null);
  if (flight.current === null) flight.current = createFlight();

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const state = flight.current;
    if (!state) return;
    state.phase = 'pending';
    controls.minDistance = 0.000001;
    state.duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1.65;

    const interrupt = () => {
      if (focusedBody === 'venus') setVenusEarthView(false);
      if (state.phase === 'flight') {
        state.phase = 'follow';
        controls.minDistance = state.minDistance;
      }
    };
    controls.addEventListener('controlstart', interrupt);
    controls.addEventListener('control', interrupt);
    return () => {
      controls.removeEventListener('controlstart', interrupt);
      controls.removeEventListener('control', interrupt);
    };
  }, [focusedBody, width, height, isTrueScale, controlsRef, setVenusEarthView]);

  useEffect(() => {
    if ((city || landmark || alignVenus) && flight.current) flight.current.phase = 'pending';
  }, [city, landmark, alignVenus, chartDateRevision]);

  useFrame(({ camera }, delta) => {
    const controls = controlsRef.current;
    if (!controls || !focusedBody || !(camera instanceof THREE.PerspectiveCamera) || width <= 0 || height <= 0) return;

    const state = flight.current;
    if (!state) return;
    const radius = resolveFocusRadius(focusedBody, timeRef.current, isTrueScale, state.target);
    if (radius === null) {
      state.phase = 'pending';
      return;
    }

    if (state.phase === 'pending') {
      controls.getTarget(state.startTarget, false);
      controls.getPosition(state.startDirection, false).sub(state.startTarget);
      state.startDistance = Math.max(state.startDirection.length(), 0.000001);
      state.startDirection.normalize();

      const frameHeight = width > 980
        ? Math.min(height * 0.59, width * 0.385)
        : Math.min(height * 0.54, width * 0.78);
      state.minDistance = Math.max(radius * 1.12, 0.000001);
      const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
      state.endDistance = radius / Math.sin(Math.atan(Math.tan(halfFov) * frameHeight / height));
      state.endDirection.copy(state.target).negate().normalize();
      if (state.endDirection.lengthSq() === 0) state.endDirection.set(0, 1, 0);
      state.endDirection.applyAxisAngle(NORTH, Math.PI / 3);
      state.endDirection.z += 0.45;
      state.endDirection.normalize();
      const site = city ?? landmark;
      if (site) {
        setPlanetOrientation(city ? Body.Earth : Body.Moon, timeRef.current, state.planetOrientation);
        mapDirection(site.latitude, site.longitude, state.endDirection).applyQuaternion(state.planetOrientation);
      }
      if (alignVenus) {
        state.endDirection.set(...getPlanetPosition(Body.Earth, timeRef.current)).sub(state.target).normalize();
      }
      if (state.startDirection.lengthSq() === 0) state.startDirection.copy(state.endDirection);
      state.turn.setFromUnitVectors(state.startDirection, state.endDirection);
      state.elapsed = 0;
      state.phase = 'flight';
    }

    if (state.phase === 'flight') {
      state.elapsed += Math.min(delta, 0.14);
      const progress = state.duration && !alignVenus ? Math.min(state.elapsed / state.duration, 1) : 1;
      const eased = THREE.MathUtils.smootherstep(progress, 0, 1);
      const distance = state.startDistance * (state.endDistance / state.startDistance) ** eased;

      // Interpolate angle and distance independently so the camera never cuts through the target.
      state.lookAt.lerpVectors(state.startTarget, state.target, eased);
      state.rotation.identity().slerp(state.turn, eased);
      state.position.copy(state.startDirection).applyQuaternion(state.rotation).multiplyScalar(distance).add(state.lookAt);
      const { position, lookAt } = state;
      void controls.setLookAt(position.x, position.y, position.z, lookAt.x, lookAt.y, lookAt.z, false);
      if (progress === 1) {
        state.phase = 'follow';
        controls.minDistance = state.minDistance;
      }
    } else if (alignVenus) {
      controls.getTarget(state.lookAt, false);
      const distance = controls.getPosition(state.position, false).distanceTo(state.lookAt);
      state.position.set(...getPlanetPosition(Body.Earth, timeRef.current))
        .sub(state.target).normalize().multiplyScalar(distance).add(state.target);
      const { position, target } = state;
      void controls.setLookAt(position.x, position.y, position.z, target.x, target.y, target.z, false);
    } else {
      state.movement.subVectors(state.target, state.previousTarget);
      if (state.movement.lengthSq() > 0) controls.followMovement(state.movement);
    }

    state.previousTarget.copy(state.target);
  }, -2); // Update the tracking target before Drei applies the camera at -1.

  return null;
};
