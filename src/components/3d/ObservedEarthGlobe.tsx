import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import type { Texture } from 'three';
import { surfaceMaps } from '../../data/surfaces';
import { mapDirection } from '../../utils/planetOrientation';
import { useColorTexture } from './useColorTexture';

const BaseEarth = () => <meshBasicMaterial map={useColorTexture(surfaceMaps.earth)} color="#5e7089" />;
const cameraDistance = 6.61;
const initial = mapDirection(0, -75.2, new Vector3()).multiplyScalar(cameraDistance);

const SatellitePosition = ({ longitude }: { longitude: number }) => {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    mapDirection(0, longitude, camera.position).multiplyScalar(cameraDistance);
    camera.lookAt(0, 0, 0);
    invalidate();
  }, [camera, invalidate, longitude]);
  return null;
};

export const ObservedEarthGlobe = ({ observation, opacity, longitude }: { observation?: Texture; opacity: number; longitude: number }) => (
  <Canvas aria-hidden frameloop="demand" dpr={[1, 1.4]} camera={{ position: initial, fov: 23, near: 0.02, far: 20 }}>
    <SatellitePosition longitude={longitude} />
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
    <OrbitControls enablePan={false} minDistance={2.2} maxDistance={11} />
  </Canvas>
);
