import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import type { Texture } from 'three';
import { surfaceMaps } from '../../data/surfaces';
import { mapDirection } from '../../utils/planetOrientation';
import { useColorTexture } from './useColorTexture';

const BaseEarth = () => <meshBasicMaterial map={useColorTexture(surfaceMaps.earth)} color="#5e7089" />;
const initial = mapDirection(12, -77, new Vector3()).multiplyScalar(3.1);

export const ObservedEarthGlobe = ({ observation, opacity }: { observation?: Texture; opacity: number }) => (
  <Canvas aria-hidden frameloop="demand" dpr={[1, 1.4]} camera={{ position: initial, fov: 47, near: 0.02, far: 20 }}>
    <mesh>
      <sphereGeometry args={[1, 96, 48]} />
      <Suspense fallback={<meshBasicMaterial color="#263753" />}><BaseEarth /></Suspense>
    </mesh>
    {observation && (
      <mesh>
        <sphereGeometry args={[1.002, 96, 48]} />
        <meshBasicMaterial map={observation} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
      </mesh>
    )}
    <OrbitControls enablePan={false} minDistance={1.35} maxDistance={5} />
  </Canvas>
);
