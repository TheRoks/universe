import { DoubleSide } from 'three';
import { useTexture } from '@react-three/drei';
import { useEffect, useMemo } from 'react';

interface RingProps {
  innerRadius: number;
  outerRadius: number;
  textureUrl: string;
  rotation?: [number, number, number];
}

export const Ring = ({ innerRadius, outerRadius, textureUrl, rotation = [0, 0, 0] }: RingProps) => {
  const loadedTexture = useTexture(textureUrl);

  // Clone texture to avoid mutating the cached version
  // Use useMemo to only clone when textureUrl changes
  const texture = useMemo(() => {
    const cloned = loadedTexture.clone();
    cloned.needsUpdate = true;
    cloned.rotation = Math.PI / 2;
    cloned.center.set(0.5, 0.5);
    return cloned;
  }, [loadedTexture]);

  // Dispose of cloned texture on unmount
  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh rotation={rotation} castShadow receiveShadow>
      <ringGeometry args={[innerRadius, outerRadius, 64]} />
      <meshStandardMaterial
        map={texture}
        side={DoubleSide}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
};
