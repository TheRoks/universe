import { useEffect, useRef } from 'react';
import { useTime } from '../../hooks/useTime';
import { planets } from '../../data/bodies';

const TOUR_DURATION = 8000; // 8 seconds per planet

export const TourController = () => {
  const { isTouring, setIsTouring, setFocusedBody } = useTime();
  const timeoutRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  useEffect(() => {
    if (!isTouring) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      stepRef.current = 0;
      return;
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
  }, [isTouring, setIsTouring, setFocusedBody]);

  return null;
};
