import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { ArrowHelper, Vector3 } from 'three';
import type { Body } from 'astronomy-engine';
import { getPlanetPosition } from '../../utils/astronomy';
import { useTime } from '../../hooks/useTime';

export const SunDirectionGuide = ({ body, radius }: { body: Body; radius: number }) => {
  const { timeRef } = useTime();
  const direction = useMemo(() => new Vector3(), []);
  const marker = useMemo(() => new ArrowHelper(new Vector3(1, 0, 0), new Vector3(), radius * 0.65, '#ffd28c', radius * 0.22, radius * 0.16), [radius]);
  useEffect(() => () => marker.dispose(), [marker]);

  useFrame(() => {
    direction.set(...getPlanetPosition(body, timeRef.current)).normalize().negate();
    marker.setDirection(direction);
    marker.position.copy(direction).multiplyScalar(radius * 1.12);
  });

  return <primitive object={marker} />;
};
