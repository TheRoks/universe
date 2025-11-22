import { type RefObject, useEffect } from 'react';
import { CameraControls } from '@react-three/drei';
import { useTime } from '../../hooks/useTime';
import { planets } from '../../data/bodies';
import { getPlanetPosition, getMoonPosition } from '../../utils/astronomy';

interface CameraControllerProps {
  controlsRef: RefObject<CameraControls | null>;
}

export const CameraController = ({ controlsRef }: CameraControllerProps) => {
  const { focusedBody, timeRef } = useTime();

  // Update camera target only when focusedBody changes or periodically (not every frame!)
  // This prevents creating thousands of transition objects per second
  useEffect(() => {
    if (!controlsRef.current || !focusedBody) return;

    let targetX = 0, targetY = 0, targetZ = 0;

    if (focusedBody === 'sun') {
      // Sun is at 0,0,0
      targetX = 0;
      targetY = 0;
      targetZ = 0;
    } else {
      // Check planets
      const planet = planets.find((p) => p.id === focusedBody);
      if (planet) {
        [targetX, targetY, targetZ] = getPlanetPosition(planet.astronomyBody, timeRef.current);
      } else {
        // Check moons
        for (const p of planets) {
          if (p.moons) {
            const moon = p.moons.find(m => m.id === focusedBody);
            if (moon) {
              const [mx, my, mz] = getMoonPosition(p.astronomyBody, moon, timeRef.current);
              const [px, py, pz] = getPlanetPosition(p.astronomyBody, timeRef.current);
              targetX = px + mx;
              targetY = py + my;
              targetZ = pz + mz;
              break;
            }
          }
        }
      }
    }

    // Update target with smooth transition, but only when needed (not every frame!)
    controlsRef.current.setTarget(targetX, targetY, targetZ, true);

    // Set up interval to update position for moving bodies (throttled to ~10 FPS)
    const interval = setInterval(() => {
      if (!controlsRef.current || !focusedBody) return;

      let newX = 0, newY = 0, newZ = 0;

      if (focusedBody !== 'sun') {
        const planet = planets.find((p) => p.id === focusedBody);
        if (planet) {
          [newX, newY, newZ] = getPlanetPosition(planet.astronomyBody, timeRef.current);
        } else {
          for (const p of planets) {
            if (p.moons) {
              const moon = p.moons.find(m => m.id === focusedBody);
              if (moon) {
                const [mx, my, mz] = getMoonPosition(p.astronomyBody, moon, timeRef.current);
                const [px, py, pz] = getPlanetPosition(p.astronomyBody, timeRef.current);
                newX = px + mx;
                newY = py + my;
                newZ = pz + mz;
                break;
              }
            }
          }
        }
      }

      // Update without transition for smooth following
      controlsRef.current.setTarget(newX, newY, newZ, false);
    }, 100); // Update 10 times per second instead of 60

    return () => clearInterval(interval);
  }, [focusedBody, timeRef, controlsRef]);

  return null;
};
