import { useFrame } from '@react-three/fiber';
import { useTime } from '../../hooks/useTime';

export const TimeUpdater = () => {
  const { advanceTime } = useTime();

  // Advance once before the camera and world objects sample the same timestamp.
  useFrame((_, delta) => advanceTime(Math.min(delta, 0.1)), -3);

  return null;
};
