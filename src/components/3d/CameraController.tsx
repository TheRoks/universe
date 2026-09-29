import { type RefObject, useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useTime } from '../../hooks/useTime';
import { dwarfPlanets, planets } from '../../data/bodies';
import { getDwarfPlanetPosition, getMoonPosition, getPlanetPosition, AU_SCALE } from '../../utils/astronomy';
import { missions } from '../../data/missions';
import { smallBodies } from '../../data/smallBodies';
import { getTrajectoryState } from '../../utils/trajectory';
import * as THREE from 'three';

interface CameraControllerProps {
  controlsRef: RefObject<CameraControls | null>;
}

const moons = planets.flatMap((planet) =>
  (planet.moons ?? []).map((moon) => ({ moon, parent: planet }))
);

const renderRadius = (radiusKm: number, isTrueScale: boolean): number =>
  isTrueScale
    ? (radiusKm / 149600000) * AU_SCALE
    : radiusKm * 0.00002;

const resolveFocusTarget = (id: string, date: Date, isTrueScale: boolean) => {
  if (id === 'sun') {
    const radius = renderRadius(695700, isTrueScale);
    return {
      position: new THREE.Vector3(),
      viewRadius: isTrueScale ? radius * 4 : 20,
      minimumDistance: isTrueScale ? radius * 8 : 3,
    };
  }

  const planet = planets.find((item) => item.id === id);
  if (planet) {
    const [x, y, z] = getPlanetPosition(planet.astronomyBody, date);
    let viewRadius = renderRadius(planet.radius, isTrueScale) * 4;
    if (!isTrueScale && planet.id === 'earth') viewRadius *= 3;
    if (!isTrueScale && (planet.id === 'jupiter' || planet.id === 'saturn')) viewRadius *= 2;
    return {
      position: new THREE.Vector3(x, y, z),
      viewRadius,
      minimumDistance: isTrueScale ? viewRadius * 1.5 : 3,
    };
  }

  const moonEntry = moons.find((item) => item.moon.id === id);
  if (moonEntry) {
    const [parentX, parentY, parentZ] = getPlanetPosition(moonEntry.parent.astronomyBody, date);
    const [moonX, moonY, moonZ] = getMoonPosition(moonEntry.parent.astronomyBody, moonEntry.moon, date);
    const radius = renderRadius(moonEntry.moon.radius, isTrueScale);
    return {
      position: new THREE.Vector3(parentX + moonX, parentY + moonY, parentZ + moonZ),
      viewRadius: radius * 4,
      minimumDistance: Math.max(radius * 8, 0.00001),
    };
  }

  const dwarfPlanet = dwarfPlanets.find((item) => item.id === id);
  if (dwarfPlanet) {
    const [x, y, z] = getDwarfPlanetPosition(dwarfPlanet, date);
    const radius = renderRadius(dwarfPlanet.radius, isTrueScale);
    return {
      position: new THREE.Vector3(x, y, z),
      viewRadius: radius * 4,
      minimumDistance: Math.max(radius * 8, 0.00001),
    };
  }

  const trajectory = missions.find((item) => item.id === id) ??
    smallBodies.find((item) => item.id === id && item.samples);
  if (trajectory?.samples) {
    const state = getTrajectoryState(trajectory.samples, date);
    if (!state) return null;
    return {
      position: new THREE.Vector3(
        state.positionAu[0] * AU_SCALE,
        state.positionAu[1] * AU_SCALE,
        state.positionAu[2] * AU_SCALE
      ),
      viewRadius: 1,
      minimumDistance: 0.3
    };
  }

  return null;
};

export const CameraController = ({ controlsRef }: CameraControllerProps) => {
  const { focusedBody, timeRef, isTrueScale } = useTime();
  const transitionStartPos = useRef(new THREE.Vector3());
  const transitionStartTarget = useRef(new THREE.Vector3());
  const transitionStartTime = useRef(0);
  const isTransitioning = useRef(false);
  const lastTargetPos = useRef(new THREE.Vector3());
  const TRANSITION_DURATION = 2;

  useEffect(() => {
    if (!controlsRef.current || !focusedBody) return;

    controlsRef.current.getPosition(transitionStartPos.current);
    controlsRef.current.getTarget(transitionStartTarget.current);
    transitionStartTime.current = performance.now() / 1000;
    isTransitioning.current = true;
  }, [focusedBody, controlsRef]);

  useFrame((state, delta) => {
    if (!controlsRef.current || !focusedBody) return;

    const focus = resolveFocusTarget(focusedBody, timeRef.current, isTrueScale);
    if (!focus) return;

    const currentTargetPos = focus.position;
    const fovFactor = 0.4142;
    const distanceMultiplier = window.innerWidth < 768 ? 0.8 : 0.5;
    const distance = Math.max((focus.viewRadius / fovFactor) * distanceMultiplier, focus.minimumDistance);

    const sunToTarget = currentTargetPos.clone().normalize();
    if (sunToTarget.lengthSq() === 0) sunToTarget.set(0, 1, 0);

    const slowOrbitSpeed = 0.1;
    const timeOffset = state.clock.getElapsedTime() * slowOrbitSpeed;
    const offsetDir = sunToTarget.clone()
      .applyAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 4 + timeOffset);
    offsetDir.z += 0.5;
    offsetDir.normalize();

    const idealCameraPos = currentTargetPos.clone().add(offsetDir.multiplyScalar(distance));

    if (isTransitioning.current) {
      const elapsed = performance.now() / 1000 - transitionStartTime.current;
      let progress = Math.min(elapsed / TRANSITION_DURATION, 1);
      progress = progress * progress * (3 - 2 * progress);

      if (progress >= 1) {
        isTransitioning.current = false;
        controlsRef.current.setLookAt(
          idealCameraPos.x, idealCameraPos.y, idealCameraPos.z,
          currentTargetPos.x, currentTargetPos.y, currentTargetPos.z,
          false
        );
      } else {
        const nextPos = new THREE.Vector3().lerpVectors(transitionStartPos.current, idealCameraPos, progress);
        const nextTarget = new THREE.Vector3().lerpVectors(transitionStartTarget.current, currentTargetPos, progress);
        controlsRef.current.setLookAt(
          nextPos.x, nextPos.y, nextPos.z,
          nextTarget.x, nextTarget.y, nextTarget.z,
          false
        );
      }
    } else {
      const deltaMove = currentTargetPos.clone().sub(lastTargetPos.current);
      const currentCamPos = controlsRef.current.getPosition(new THREE.Vector3()).add(deltaMove);
      const currentTarget = controlsRef.current.getTarget(new THREE.Vector3()).add(deltaMove);
      const relativeOffset = currentCamPos.clone().sub(currentTargetPos);
      relativeOffset.applyAxisAngle(new THREE.Vector3(0, 0, 1), slowOrbitSpeed * delta);
      currentCamPos.copy(currentTargetPos).add(relativeOffset);

      controlsRef.current.setLookAt(
        currentCamPos.x, currentCamPos.y, currentCamPos.z,
        currentTarget.x, currentTarget.y, currentTarget.z,
        false
      );
    }

    lastTargetPos.current.copy(currentTargetPos);
  }, 1);

  return null;
};
