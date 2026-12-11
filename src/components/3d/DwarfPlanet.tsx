import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { Mesh, SphereGeometry, Vector3 } from 'three';
import type { Group } from 'three';
import type { DwarfPlanetData } from '../../data/bodies';
import { AU_SCALE, getDwarfPlanetPosition, getPlanetPosition } from '../../utils/astronomy';
import { useTime } from '../../hooks/useTime';
import { useColorTexture } from './useColorTexture';
import { BodyLabel } from './BodyLabel';

interface DwarfPlanetProps {
  data: DwarfPlanetData;
}

export const DwarfPlanet = ({ data }: DwarfPlanetProps) => {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const { timeRef, isTrueScale, focusedBody, setFocusedBody, showLabels } = useTime();
  const texture = useColorTexture(data.textureUrl);

  const trueScaleSize = (data.radius / 149600000) * AU_SCALE;
  const visualScaleSize = data.radius * 0.00002;
  const size = isTrueScale ? trueScaleSize : visualScaleSize;

  const geometry = useMemo(() => new SphereGeometry(size, 32, 32), [size]);
  const orbitPoints = useMemo(() => {
    const points: Vector3[] = [];
    if (data.astronomyBody) {
      const periodMs = data.orbitPeriod * 365.25 * 86_400_000;
      const epoch = Date.UTC(2000, 0, 1, 12);
      for (let index = 0; index <= 128; index += 1) {
        const date = new Date(epoch + periodMs * index / 128);
        const [x, y, z] = getPlanetPosition(data.astronomyBody, date);
        points.push(new Vector3(x, y, z));
      }
    } else {
      const radius = data.orbitRadius * AU_SCALE;
      for (let index = 0; index <= 128; index += 1) {
        const angle = (index / 128) * Math.PI * 2;
        points.push(new Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
      }
    }
    return points;
  }, [data.astronomyBody, data.orbitPeriod, data.orbitRadius]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    if (!groupRef.current) return;
    const [x, y, z] = getDwarfPlanetPosition(data, timeRef.current);
    groupRef.current.position.set(x, y, z);
    if (meshRef.current) meshRef.current.rotation.y += 0.001;
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    setFocusedBody(data.id);
  };

  return (
    <>
      <Line
        points={orbitPoints}
        color={data.color}
        lineWidth={1}
        transparent
        depthWrite={false}
        opacity={focusedBody && focusedBody !== data.id ? 0.09 : 0.25}
      />
      <group ref={groupRef} onClick={handleClick}>
        <mesh ref={meshRef} castShadow receiveShadow geometry={geometry}>
          <meshStandardMaterial map={texture} color={data.color} />
        </mesh>
        {showLabels && focusedBody === data.id && (
          <BodyLabel name={data.name} radius={size} />
        )}
        {showLabels && !focusedBody && (
          <Html distanceFactor={100}>
            <div style={{
              color: 'white',
              fontSize: '12px',
              background: 'rgba(0,0,0,0.5)',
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
    </>
  );
};
