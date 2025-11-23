import { useFrame } from '@react-three/fiber';
import { useTime } from '../../hooks/useTime';

export const TimeUpdater = () => {
  const { advanceTime } = useTime();

  // Priority -1 ensures this runs before other components (default priority 0)
  // This guarantees that all components see the updated time for the current frame
  useFrame((_, delta) => {
    advanceTime(delta);
  }, -1);

  return null;
};
