import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { useColorTexture } from './useColorTexture';
import { surfaceMaps } from '../../data/surfaces';
import type { LightTarget } from '../../utils/lightTravel';

const colors = { sun: '#ffb65e', mars: '#d78559', voyager2: '#f4c783' };

const EarthMaterial = () => <meshStandardMaterial map={useColorTexture(surfaceMaps.earth)} roughness={0.75} />;

export const SignalPath = ({ target, progress }: { target: LightTarget; progress: number }) => (
  <Canvas aria-hidden orthographic dpr={[1, 1.4]} camera={{ position: [0, 0, 9], zoom: 36 }} frameloop="demand">
    <ambientLight intensity={0.65} />
    <directionalLight position={[-3, 5, 6]} intensity={3} />
    <group scale={0.85}>
      <Line points={[[-3, 0, 0], [3, 0, 0]]} color="#5e8ccc" lineWidth={1} transparent opacity={0.62} />
      <Line points={[[-3, 0, 0], [-3 + 6 * progress, 0, 0]]} color="#87eafa" lineWidth={2} transparent opacity={0.84} />
      <mesh position={[-3 + 6 * progress, 0, 0.21]}>
        <sphereGeometry args={[0.086, 16, 8]} />
        <meshBasicMaterial color="#b5f7ff" />
      </mesh>
      <group position={[-3, 0, 0]} rotation={[0.16, 0.65, 0]}>
        {target === 'voyager2' ? (
          <group rotation={[0.4, 0.68, 0.28]}>
            <mesh>
              <cylinderGeometry args={[0.47, 0.2, 0.17, 24]} />
              <meshStandardMaterial color="#ece4cc" metalness={0.2} />
            </mesh>
            <mesh position={[0, -0.21, 0]}>
              <boxGeometry args={[0.45, 0.28, 0.36]} />
              <meshStandardMaterial color={colors[target]} />
            </mesh>
            <Line points={[[-0.86, -0.19, 0], [0.8, -0.19, 0]]} color="#dccba4" />
          </group>
        ) : (
          <mesh>
            <sphereGeometry args={[target === 'sun' ? 0.61 : 0.46, 48, 24]} />
            <meshStandardMaterial color={colors[target]} emissive={target === 'sun' ? colors.sun : '#000000'} emissiveIntensity={target === 'sun' ? 0.68 : 0} />
          </mesh>
        )}
      </group>
      <mesh position={[3, 0, 0]}>
        <sphereGeometry args={[0.43, 48, 24]} />
        <Suspense fallback={<meshStandardMaterial color="#45a0cb" />}><EarthMaterial /></Suspense>
      </mesh>
    </group>
  </Canvas>
);
