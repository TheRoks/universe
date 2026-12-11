import { type RefObject, useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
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

const NORTH = new THREE.Vector3(0, 0, 1);
const resolveFocusTarget = (id: string, date: Date, isTrueScale: boolean) => {
  if (id === 'sun') {
    const radius = isTrueScale ? renderRadius(695700, true) : 2;
    return {
      position: new THREE.Vector3(),
      viewRadius: radius * 1.15,
    };
  }

  const planet = planets.find((item) => item.id === id);
  if (planet) {
    const [x, y, z] = getPlanetPosition(planet.astronomyBody, date);
    const viewRadius = renderRadius(planet.radius, isTrueScale) * (planet.rings?.outerRadius ?? 1);
    return {
      position: new THREE.Vector3(x, y, z),
      viewRadius,
    };
  }

  const moonEntry = moons.find((item) => item.moon.id === id);
  if (moonEntry) {
    const [parentX, parentY, parentZ] = getPlanetPosition(moonEntry.parent.astronomyBody, date);
    const [moonX, moonY, moonZ] = getMoonPosition(moonEntry.parent.astronomyBody, moonEntry.moon, date);
    const radius = renderRadius(moonEntry.moon.radius, isTrueScale);
    return {
      position: new THREE.Vector3(parentX + moonX, parentY + moonY, parentZ + moonZ),
      viewRadius: radius,
    };
  }

  const dwarfPlanet = dwarfPlanets.find((item) => item.id === id);
  if (dwarfPlanet) {
    const [x, y, z] = getDwarfPlanetPosition(dwarfPlanet, date);
    const radius = renderRadius(dwarfPlanet.radius, isTrueScale);
    return {
      position: new THREE.Vector3(x, y, z),
      viewRadius: radius,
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
      viewRadius: 0.28
    };
  }

  return null;
};

export const CameraController = ({ controlsRef }: CameraControllerProps) => {
  const { focusedBody, timeRef, isTrueScale } = useTime();
  const transitionStartPos = useRef(new THREE.Vector3());
  const transitionStartTarget = useRef(new THREE.Vector3());
  const size = useThree((state) => state.size);
  const transitionStartTime = useRef(0);
  const isTransitioning = useRef(false);
  const lastTargetPos = useRef(new THREE.Vector3());
  const cameraPosition = useRef(new THREE.Vector3());
  const cameraTarget = useRef(new THREE.Vector3());
  const offset = useRef(new THREE.Vector3());
  const transitionDuration = useRef(1_700);

  useEffect(() => {
    if (!controlsRef.current || !focusedBody) return;

    controlsRef.current.getPosition(transitionStartPos.current, false);
    controlsRef.current.getTarget(transitionStartTarget.current, false);
    transitionStartTime.current = performance.now();
    transitionDuration.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1_700;
    isTransitioning.current = true;
  }, [focusedBody, size.width, size.height, isTrueScale, controlsRef]);

  useFrame(({ camera }) => {
    const controls = controlsRef.current;
    if (!controls || !focusedBody || !(camera instanceof THREE.PerspectiveCamera)) return;

    const focus = resolveFocusTarget(focusedBody, timeRef.current, isTrueScale);
    if (!focus) return;

    const target = focus.position;
    const nextPosition = cameraPosition.current;
    const nextTarget = cameraTarget.current;
    const cameraOffset = offset.current;

    if (isTransitioning.current) {
      const elapsed = performance.now() - transitionStartTime.current;
      const progress = transitionDuration.current ? Math.min(elapsed / transitionDuration.current, 1) : 1;
      const eased = progress * progress * (3 - 2 * progress);
      // Fit the globe or its rings inside the available width on portrait screens.
      const frameHeight = Math.min(size.height * 0.50, size.width * 0.72);
      const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
      const distance = focus.viewRadius / Math.sin(Math.atan(Math.tan(halfFov) * frameHeight / size.height));

      // Start on the lit side with enough phase angle to show the terminator.
      cameraOffset.copy(target).negate().normalize();
      if (cameraOffset.lengthSq() === 0) cameraOffset.set(0, 1, 0);
      cameraOffset.applyAxisAngle(NORTH, Math.PI / 3);
      cameraOffset.z += 0.45;
      cameraOffset.setLength(distance);
      nextPosition.copy(target).add(cameraOffset).lerp(transitionStartPos.current, 1 - eased);
      nextTarget.copy(transitionStartTarget.current).lerp(target, eased);
      isTransitioning.current = progress < 1;
      controls.setLookAt(nextPosition.x, nextPosition.y, nextPosition.z, nextTarget.x, nextTarget.y, nextTarget.z, false);
    } else {
      cameraOffset.subVectors(target, lastTargetPos.current);
      if (cameraOffset.lengthSq() > 0) {
        controls.getTarget(nextTarget).add(cameraOffset);
        controls.moveTo(nextTarget.x, nextTarget.y, nextTarget.z);
      }
    }

    lastTargetPos.current.copy(target);
  });

  return null;
};
