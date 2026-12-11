import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { constellations } from '../../data/constellations';
import { useTime } from '../../hooks/useTime';
import { equatorialDirection } from '../../utils/skyDome';

export const Constellations = () => {
  const { showConstellations } = useTime();
  const points = useMemo(() => constellations.flatMap((constellation) =>
    constellation.lines.flatMap((segment) => segment.map(({ ra, dec }) =>
      equatorialDirection(ra, dec).multiplyScalar(7_900)
    ))
  ), []);

  if (!showConstellations) return null;

  return (
    <Line
      points={points}
      segments
      color="#71b8ed"
      lineWidth={1}
      transparent
      opacity={0.45}
      depthWrite={false}
      raycast={() => null}
      renderOrder={-30}
    />
  );
};
