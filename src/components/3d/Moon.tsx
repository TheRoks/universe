import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Mesh, SphereGeometry, Vector4 } from 'three';
import { Html } from '@react-three/drei';
import { Body } from 'astronomy-engine';
import { useTime } from '../../hooks/useTime';
import { useColorTexture } from './useColorTexture';
import { BodyLabel } from './BodyLabel';
import { applySolarShadow } from './solarShadow';
import { getMoonPosition } from '../../utils/astronomy';
import type { MoonData } from '../../data/bodies';

interface MoonProps {
  data: MoonData;
  parentBody: Body;
  parentRadius: number;
}

export const Moon = ({ data, parentBody, parentRadius }: MoonProps) => {
  const meshRef = useRef<Mesh>(null);
  const { timeRef, isTrueScale, setFocusedBody, focusedBody, showLabels } = useTime();
  const texture = useColorTexture(data.textureUrl);
  const casters = useMemo(() => [new Vector4()], []);

  useFrame(() => {
    if (meshRef.current) {
      const [x, y, z] = getMoonPosition(parentBody, data, timeRef.current);
      meshRef.current.position.set(x, y, z);
      casters[0].set(-x, -y, -z, parentRadius);
    }
  }, -2);

  // Visual scale adjustment
  const trueScaleSize = (data.radius / 149600000) * 20;
  const visualScaleSize = data.radius * 0.00002;
  const size = isTrueScale ? trueScaleSize : visualScaleSize;

  // Memoize geometry to prevent recreation on every render
  const geometry = useMemo(() => new SphereGeometry(size, 32, 32), [size]);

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
    <mesh ref={meshRef} onClick={handleMoonClick} geometry={geometry}>
      <meshStandardMaterial map={texture} color={data.color} onBeforeCompile={(shader) => applySolarShadow(shader, casters)} />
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
    </mesh>
  );
};
