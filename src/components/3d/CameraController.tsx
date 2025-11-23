import { type RefObject, useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useTime } from '../../hooks/useTime';
import { planets } from '../../data/bodies';
import { getPlanetPosition } from '../../utils/astronomy';
import * as THREE from 'three';

interface CameraControllerProps {
  controlsRef: RefObject<CameraControls | null>;
}

export const CameraController = ({ controlsRef }: CameraControllerProps) => {
  const { focusedBody, timeRef } = useTime();
  const transitionStartPos = useRef(new THREE.Vector3());
  const transitionStartTarget = useRef(new THREE.Vector3());
  const transitionStartTime = useRef(0);
  const isTransitioning = useRef(false);
  const lastTargetPos = useRef(new THREE.Vector3());
  const TRANSITION_DURATION = 2.0; // Seconds

  // Handle focus changes (initial positioning)
  useEffect(() => {
    if (!controlsRef.current || !focusedBody) return;

    // Capture start state
    controlsRef.current.getPosition(transitionStartPos.current);
    controlsRef.current.getTarget(transitionStartTarget.current);
    transitionStartTime.current = performance.now() / 1000;
    isTransitioning.current = true;

  }, [focusedBody, controlsRef]); // Removed timeRef and isTouring to avoid resetting on time updates

  // Smooth follow on every frame
  useFrame((state, delta) => {
    if (!controlsRef.current || !focusedBody) return;

    let planetX = 0, planetY = 0, planetZ = 0;
    let viewRadius = 20; // Default for sun

    // 1. Get Current Planet Position & Radius
    if (focusedBody === 'sun') {
      planetX = 0; planetY = 0; planetZ = 0;
    } else {
      const planet = planets.find((p) => p.id === focusedBody);
      if (planet) {
        [planetX, planetY, planetZ] = getPlanetPosition(planet.astronomyBody, timeRef.current);

        // Calculate view radius (simplified from previous logic for brevity, but keeping core idea)
        // We can reuse the logic if we want, but for now let's approximate or extract it.
        // To keep it robust, let's just use a simpler heuristic or copy the logic.
        // Let's use the planet radius * factor.
        viewRadius = planet.radius * 0.00002 * 4; // Approx visual size
        if (planet.id === 'earth') viewRadius *= 3; // Space for moon
        if (planet.id === 'jupiter') viewRadius *= 2; // Space for moons
        if (planet.id === 'saturn') viewRadius *= 2; // Rings
      }
    }

    const currentPlanetPos = new THREE.Vector3(planetX, planetY, planetZ);

    // 2. Calculate Ideal Camera Position (Cinematic Angle)
    // We calculate this every frame so it tracks the planet
    const fovFactor = 0.4142;
    // Increase distance on mobile to ensure planets fit in narrower viewport
    const isMobile = window.innerWidth < 768;
    const distanceMultiplier = isMobile ? 0.8 : 0.5; // Further back on mobile
    const distance = Math.max((viewRadius / fovFactor) * distanceMultiplier, 3);

    // Vector from Sun to Planet (for rim lighting)
    let sunToPlanet = currentPlanetPos.clone().normalize();
    if (sunToPlanet.lengthSq() === 0) sunToPlanet = new THREE.Vector3(0, 1, 0); // Fallback for Sun

    // Dynamic Orbit Rotation
    const slowOrbitSpeed = 0.1;
    const timeOffset = state.clock.getElapsedTime() * slowOrbitSpeed;

    // Rim lighting angle + dynamic orbit
    const offsetDir = sunToPlanet.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 4 + timeOffset);
    offsetDir.z += 0.5; // Look from above
    offsetDir.normalize();

    const idealCameraPos = currentPlanetPos.clone().add(offsetDir.multiplyScalar(distance));


    // 3. Handle Transition or Follow
    if (isTransitioning.current) {
      const now = performance.now() / 1000;
      const elapsed = now - transitionStartTime.current;
      let t = Math.min(elapsed / TRANSITION_DURATION, 1);

      // Easing (Smoothstep)
      t = t * t * (3 - 2 * t);

      if (t >= 1) {
        isTransitioning.current = false;
        // Snap to final to ensure precision
        controlsRef.current.setLookAt(
          idealCameraPos.x, idealCameraPos.y, idealCameraPos.z,
          currentPlanetPos.x, currentPlanetPos.y, currentPlanetPos.z,
          false
        );
      } else {
        // Interpolate
        const nextPos = new THREE.Vector3().lerpVectors(transitionStartPos.current, idealCameraPos, t);
        const nextTarget = new THREE.Vector3().lerpVectors(transitionStartTarget.current, currentPlanetPos, t);

        controlsRef.current.setLookAt(
          nextPos.x, nextPos.y, nextPos.z,
          nextTarget.x, nextTarget.y, nextTarget.z,
          false
        );
      }
    } else {
      // Steady State: Offset-based Following
      // This allows user to rotate around the planet while following
      // We calculate offset relative to the NEW planet position to avoid jump
      // But wait, if we use the offset from the PREVIOUS frame's camera pos relative to NEW planet pos,
      // we are effectively dragging the camera along.

      // Ideally:
      // NewPos = PlanetPos + (OldPos - OldPlanetPos)
      // But we don't have OldPlanetPos easily.
      // Instead:
      // NewPos = PlanetPos + (CurrentPos - PlanetPos) ??? No, CurrentPos is already outdated?
      // No, CurrentPos is where the camera IS right now (rendered last frame).
      // PlanetPos is where the planet IS right now (computed this frame).

      // If we want to maintain the RELATIVE position:
      // We need to know where the planet WAS last frame.
      // Or, we can just use the "Ideal Offset" we calculated above?
      // If we use "Ideal Offset", we force the camera to the cinematic angle, disabling user rotation.

      // To allow user rotation:
      // We need to apply the DELTA of planet movement to the camera.
      // CameraPos += (PlanetPos - LastPlanetPos)

      if (lastTargetPos.current) {
        const deltaMove = currentPlanetPos.clone().sub(lastTargetPos.current);

        // Get current camera state (which might have been modified by user interaction)
        const currentCamPos = controlsRef.current.getPosition(new THREE.Vector3());
        const currentTarget = controlsRef.current.getTarget(new THREE.Vector3());

        // Apply planet movement to BOTH camera position and target
        // This keeps the camera "attached" to the planet's frame of reference
        // while preserving any manual panning/zooming (dollyToCursor)
        const newCamPos = currentCamPos.add(deltaMove);
        const newTarget = currentTarget.add(deltaMove);

        // Dynamic Orbit: Rotate camera around the planet center
        // We rotate the vector from Planet Center -> Camera
        const relOffset = newCamPos.clone().sub(currentPlanetPos);
        relOffset.applyAxisAngle(new THREE.Vector3(0, 0, 1), slowOrbitSpeed * delta);

        // Apply rotation to camera position
        newCamPos.copy(currentPlanetPos).add(relOffset);

        controlsRef.current.setLookAt(
          newCamPos.x, newCamPos.y, newCamPos.z,
          newTarget.x, newTarget.y, newTarget.z,
          false
        );
      }
    }

    // Update last target ref
    lastTargetPos.current.copy(currentPlanetPos);

  }, 1);

  return null;
};
