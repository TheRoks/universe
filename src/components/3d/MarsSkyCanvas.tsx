import { useEffect, useLayoutEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { BufferGeometry, Float32BufferAttribute, MathUtils, Vector3 } from 'three';
import type { getMarsSky } from '../../utils/marsSky';

type MarsSky = ReturnType<typeof getMarsSky>;
const aim = (azimuth: number, altitude: number) => {
  const angle = MathUtils.degToRad(azimuth);
  const height = MathUtils.degToRad(altitude);
  return new Vector3(Math.sin(angle) * Math.cos(height), Math.sin(height), -Math.cos(angle) * Math.cos(height));
};

const Horizon = ({ heading, elevation, sky }: { heading: number; elevation: number; sky: MarsSky }) => {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    camera.lookAt(aim(heading, elevation));
    invalidate();
  }, [camera, elevation, heading, invalidate]);

  const terrain = useMemo(() => {
    const positions = [];
    for (let index = 0; index <= 144; index += 1) {
      const angle = index * Math.PI / 72;
      const ridge = 0.6 + 0.6 * Math.sin(angle * 4) ** 2 + 0.35 * Math.sin(angle * 13) ** 2;
      positions.push(Math.sin(angle) * 32, ridge - 0.18, -Math.cos(angle) * 32);
      positions.push(Math.sin(angle) * 32, -2, -Math.cos(angle) * 32);
    }
    const indices = [];
    for (let index = 0; index < 288; index += 2) indices.push(index, index + 1, index + 2, index + 1, index + 3, index + 2);
    return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3)).setIndex(indices);
  }, []);

  useEffect(() => () => terrain.dispose(), [terrain]);

  const closePair = sky.separationDegrees < 2;
  const objects = [
    { ...sky.sun, name: 'Sun', color: '#ffc78d' },
    { ...sky.earth, name: closePair && sky.moon.altitude >= 0 ? 'Earth & Moon' : 'Earth', color: '#b3e8ff' },
    ...(!closePair || sky.earth.altitude < 0 ? [{ ...sky.moon, name: 'Moon', color: '#eedffe' }] : []),
  ];

  return (
    <>
      <mesh geometry={terrain}><meshBasicMaterial color="#332426" side={2} /></mesh>
      <mesh position={[0, -1.99, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshBasicMaterial color="#251b22" />
      </mesh>
      {objects.filter(({ altitude }) => altitude >= 0).map((object) => (
        <group key={object.name} position={aim(object.azimuth, object.altitude).multiplyScalar(23)}>
          <mesh>
            <sphereGeometry args={[object.name === 'Sun' ? 0.24 : 0.085, 16, 8]} />
            <meshBasicMaterial color={object.color} />
          </mesh>
          <Html center position={[0, 0.47, 0]}><span className="mars-sky-label">{object.name}</span></Html>
        </group>
      ))}
    </>
  );
};

export const MarsSkyCanvas = ({ heading, elevation, sky, verticalFov = 47 }: {
  heading: number; elevation: number; sky: MarsSky; verticalFov?: number;
}) => (
  <Canvas aria-hidden frameloop="demand" dpr={[1, 1.4]} camera={{ position: [0, 0, 0], fov: verticalFov, near: 0.02, far: 100 }}>
    <Horizon heading={heading} elevation={elevation} sky={sky} />
  </Canvas>
);
