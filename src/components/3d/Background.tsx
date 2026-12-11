import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { BackSide, Color, MathUtils } from 'three';
import type { MeshBasicMaterial } from 'three';
import { useTime } from '../../hooks/useTime';
import { useColorTexture } from './useColorTexture';

const overviewTint = new Color('#596881');
const closeupTint = new Color('#30394d');

export const Background = () => {
  const texture = useColorTexture('/textures/milky_way.jpg');
  const materialRef = useRef<MeshBasicMaterial>(null);
  const { focusedBody } = useTime();

  useFrame((_state, delta) => {
    const tint = focusedBody ? closeupTint : overviewTint;
    materialRef.current?.color.lerp(tint, MathUtils.damp(0, 1, 4, delta));
  });

  return (
    <mesh raycast={() => null}>
      <sphereGeometry args={[5000, 64, 64]} />
      <meshBasicMaterial ref={materialRef} map={texture} side={BackSide} color={overviewTint} />
    </mesh>
  );
};
