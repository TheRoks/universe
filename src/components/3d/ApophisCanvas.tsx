import { Suspense, useMemo } from 'react';
import { Body, HelioVector } from 'astronomy-engine';
import { Canvas } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import { Quaternion, Vector3 } from 'three';
import { surfaceMaps } from '../../data/surfaces';
import { apophisClosest, apophisState, apophisStraightLine, apophisTrack, earthMeanRadiusKm, geostationaryRadiusKm } from '../../utils/apophis';
import { setPlanetOrientation } from '../../utils/planetOrientation';
import { useColorTexture } from './useColorTexture';

type Props = { timestamp: number; start: number; end: number; wide: boolean; showStraight: boolean };
const fitPoint = (value: [number, number, number]) => new Vector3(...value).divideScalar(earthMeanRadiusKm);
const closest = apophisState(apophisClosest);
const cameraAxis = new Vector3(...closest.position).cross(new Vector3(...closest.velocity)).normalize()
  .add(new Vector3(...closest.position).normalize().multiplyScalar(0.13)).normalize();

const ringRadius = geostationaryRadiusKm / earthMeanRadiusKm;
const ringPoints = Array.from({ length: 129 }, (_, index) => {
  const angle = 2 * Math.PI * index / 128;
  return new Vector3(ringRadius * Math.cos(angle), 0, ringRadius * Math.sin(angle));
});
const EarthMaterial = () => <meshStandardMaterial map={useColorTexture(surfaceMaps.earth)} roughness={0.9} />;

export const ApophisCanvas = ({ timestamp, start, end, wide, showStraight }: Props) => {
  const curves = useMemo(() => ({
    inbound: apophisTrack(start, apophisClosest, 85).map(({ position }) => fitPoint(position)),
    outbound: apophisTrack(apophisClosest, end, 85).map(({ position }) => fitPoint(position)),
    straight: [fitPoint(apophisStraightLine(start)), fitPoint(apophisStraightLine(end))],
  }), [start, end]);
  const date = new Date(timestamp);
  const orientation = new Quaternion();
  setPlanetOrientation(Body.Earth, date, orientation);
  const heliocentric = HelioVector(Body.Earth, date);
  const sunlight = new Vector3(-heliocentric.x, -heliocentric.y, -heliocentric.z).normalize().multiplyScalar(40);
  const marker = fitPoint(apophisState(timestamp).position);
  const camera = useMemo(() => ({
    position: cameraAxis.clone().multiplyScalar(wide ? 125 : 27),
    up: [0, 0, 1] as [number, number, number],
    fov: 47,
    near: 0.02,
    far: 500,
  }), [wide]);

  return (
    <Canvas frameloop="demand" dpr={[1, 1.4]} camera={camera}>
      <ambientLight intensity={0.62} />
      <directionalLight position={sunlight} intensity={2.2} />
      <group quaternion={orientation}>
        <mesh>
          <sphereGeometry args={[1, 64, 32]} />
          <Suspense fallback={<meshStandardMaterial color="#22527c" />}><EarthMaterial /></Suspense>
        </mesh>
        <Line points={ringPoints} color="#89bfdd" lineWidth={1} transparent opacity={0.7} />
      </group>
      <Html center position={[0, 0, wide ? -2.6 : -1.6]}><span className="stellar-label">Earth</span></Html>
      <Line points={curves.inbound} color="#85daeb" lineWidth={2} />
      <Line points={curves.outbound} color="#d5aa80" lineWidth={2} />
      {showStraight && <Line points={curves.straight} color="#c0aaff" lineWidth={1.5} dashed dashSize={0.6} gapSize={0.6} />}
      <Line points={[[0, 0, 0], marker]} color="#9bafce" lineWidth={1} transparent opacity={0.5} />
      <mesh position={marker}>
        <sphereGeometry args={[wide ? 0.32 : 0.13, 16, 8]} />
        <meshBasicMaterial color="#fff4dd" />
        <Html center position={[0, 0, wide ? 1.8 : 0.62]}><span className="stellar-label stellar-label-active">Apophis</span></Html>
      </mesh>
      <OrbitControls enablePan={false} minDistance={2.5} maxDistance={170} />
    </Canvas>
  );
};
