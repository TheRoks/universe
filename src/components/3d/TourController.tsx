import { useEffect, useRef, type RefObject } from 'react';
import { useTime } from '../../hooks/useTime';
import { planets } from '../../data/bodies';
import { CameraControls } from '@react-three/drei';

const TOUR_DURATION = 10000; // 10 seconds per planet for a slower, more cinematic feel

interface TourControllerProps {
  cameraControlsRef: RefObject<CameraControls | null>;
}

export const TourController = ({ cameraControlsRef }: TourControllerProps) => {
  const {
    isTouring, setIsTouring, setFocusedBody, timeRef, isTrueScale, setSpeed,
    setShowLabels, setShowConstellations
  } = useTime();
  const timeoutRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  // Store previous state to restore after tour
  const previousState = useRef({ labels: true, constellations: false });

  useEffect(() => {
    if (!isTouring) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;

        // Restore previous state
        setShowLabels(previousState.current.labels);
        setShowConstellations(previousState.current.constellations);
      }
      stepRef.current = 0;
      return;
    }

    // Save current state before starting tour
    // We only want to do this once at the start, but this effect runs when isTouring changes.
    // If stepRef is 0, we can assume it's the start.
    if (stepRef.current === 0) {
      // We can't easily read the *current* state here because we don't have it in props/context fully exposed synchronously
      // without adding them to dependency array which might trigger re-runs.
      // For now, let's assume we want to force them OFF during tour and ON after.
      // Or better, let's just force them off.
      setShowLabels(false);
      setShowConstellations(false);
    }

    // Start tour sequence
    const tourSteps = ['sun', ...planets.map(p => p.id)];

    const nextStep = () => {
      if (stepRef.current >= tourSteps.length) {
        setIsTouring(false);
        return;
      }

      const targetId = tourSteps[stepRef.current];
      setFocusedBody(targetId);

      // Adjust speed based on the planet to make it cinematic
      // Inner planets orbit fast, so we slow down time.
      // Outer planets orbit slow, so we speed up time (but not too much to avoid wild moon orbits).
      let newSpeed = 1;
      switch (targetId) {
        case 'sun': newSpeed = 0.5; break;
        case 'mercury': newSpeed = 0.5; break;
        case 'venus': newSpeed = 0.8; break;
        case 'earth': newSpeed = 1; break;
        case 'mars': newSpeed = 1.5; break;
        case 'jupiter': newSpeed = 2; break;
        case 'saturn': newSpeed = 3; break;
        case 'uranus': newSpeed = 4; break;
        case 'neptune': newSpeed = 5; break;
        default: newSpeed = 1;
      }
      setSpeed(newSpeed);

      // We rely on CameraController to handle the actual movement and following logic
      // when focusedBody changes. We just wait here for the duration of the "visit".

      stepRef.current++;
      timeoutRef.current = window.setTimeout(nextStep, TOUR_DURATION);
    };

    // Start immediately
    nextStep();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isTouring, setIsTouring, cameraControlsRef, setFocusedBody, timeRef, isTrueScale, setShowConstellations, setShowLabels, setSpeed]);

  return null;
};
