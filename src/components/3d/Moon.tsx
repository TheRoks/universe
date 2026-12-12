import { Suspense, useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Group, Mesh, SphereGeometry, Vector3, Vector4 } from 'three';
import { Html, useTexture } from '@react-three/drei';
import { Body } from 'astronomy-engine';
import { useTime } from '../../hooks/useTime';
import { useColorTexture } from './useColorTexture';
import { BodyLabel } from './BodyLabel';
import { applySolarShadow } from './solarShadow';
import { getMoonPosition } from '../../utils/astronomy';
import { mapDirection, setPlanetOrientation } from '../../utils/planetOrientation';
import { lunarLandmarks, surfaceMaps } from '../../data/surfaces';
import { useCloseSurfaceMap } from '../../hooks/useCloseSurfaceMap';
import type { MoonData } from '../../data/bodies';

interface MoonProps {
  data: MoonData;
  parentBody: Body;
  parentRadius: number;
}

export const Moon = ({ data, parentBody, parentRadius }: MoonProps) => {
  const orbitRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const { timeRef, isTrueScale, setFocusedBody, focusedBody, showLabels, lunarLandmark } = useTime();
  const isEarthMoon = data.id === 'moon';
  const landmark = isEarthMoon && focusedBody === data.id ? lunarLandmarks.find(({ id }) => id === lunarLandmark) : undefined;
  const texture = useColorTexture(isEarthMoon ? surfaceMaps.moon : data.textureUrl);
  const casters = useMemo(() => [new Vector4()], []);

  useFrame(() => {
    if (orbitRef.current) {
      const [x, y, z] = getMoonPosition(parentBody, data, timeRef.current);
      orbitRef.current.position.set(x, y, z);
      if (isEarthMoon && meshRef.current) setPlanetOrientation(Body.Moon, timeRef.current, meshRef.current.quaternion);
      casters[0].set(-x, -y, -z, parentRadius);
    }
  }, -2);

  // Visual scale adjustment
  const trueScaleSize = (data.radius / 149600000) * 20;
  const visualScaleSize = data.radius * 0.00002;
  const size = isTrueScale ? trueScaleSize : visualScaleSize;

  // Memoize geometry to prevent recreation on every render
  const detailed = useCloseSurfaceMap(meshRef, isEarthMoon && focusedBody === data.id, size);
  const segments = isEarthMoon && focusedBody === data.id ? 96 : 32;
  const geometry = useMemo(() => new SphereGeometry(size, segments, segments / 2), [size, segments]);

  // Dispose geometry when it changes
  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const handleMoonClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setFocusedBody(data.id);
  };

  return (
    <group ref={orbitRef} onClick={handleMoonClick}>
      <mesh ref={meshRef} geometry={geometry}>
        {detailed ? (
          <Suspense fallback={<meshStandardMaterial map={texture} onBeforeCompile={(shader) => applySolarShadow(shader, casters)} />}>
            <LunarRelief amount={size * 0.016} casters={casters} />
          </Suspense>
        ) : <meshStandardMaterial map={texture} color={isEarthMoon ? '#ffffff' : data.color} onBeforeCompile={(shader) => applySolarShadow(shader, casters)} />}
        {landmark && (
          <mesh position={mapDirection(landmark.latitude, landmark.longitude, new Vector3()).multiplyScalar(size * 1.014)} raycast={() => null}>
            <sphereGeometry args={[size * 0.012, 16, 8]} />
            <meshBasicMaterial color="#a6fffa" />
          </mesh>
        )}
      </mesh>
      {showLabels && focusedBody === data.id && (
        <BodyLabel name={data.name} radius={size} />
      )}
      {showLabels && !focusedBody && (
        <Html distanceFactor={100} position={[0, size * 1.5, 0]}>
          <div style={{
            color: 'white',
            fontSize: '11px',
            background: 'rgba(0,0,0,0.55)',
            padding: '2px 4px',
            borderRadius: '4px',
            pointerEvents: 'none',
            whiteSpace: 'nowrap'
          }}>
            {data.name}
          </div>
        </Html>
      )}
    </group>
  );
};

const LunarRelief = ({ amount, casters }: { amount: number; casters: Vector4[] }) => {
  const map = useColorTexture(surfaceMaps.moonClose);
  const height = useTexture(surfaceMaps.moonRelief);
  return <meshStandardMaterial map={map} bumpMap={height} bumpScale={amount} onBeforeCompile={(shader) => applySolarShadow(shader, casters)} />;
};
