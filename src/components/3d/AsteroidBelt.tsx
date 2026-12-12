import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Object3D, MathUtils } from 'three';
import { useTime } from '../../hooks/useTime';
import { AU_SCALE } from '../../utils/astronomy';

export const AsteroidBelt = () => {
  const { isLive } = useTime();
  const meshRef = useRef<InstancedMesh>(null);
  const count = 4000;

  const asteroids = useMemo(() => {
    const temp = [];
    const innerRadius = 2.2 * AU_SCALE;
    const outerRadius = 3.2 * AU_SCALE;

    for (let i = 0; i < count; i++) {
      // Random radius between inner and outer
      const radius = MathUtils.randFloat(innerRadius, outerRadius);
      // Random angle
      const angle = MathUtils.randFloat(0, Math.PI * 2);

      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      // Random height deviation (thickness of belt)
      const y = MathUtils.randFloatSpread(2);

      // Random scale for each asteroid
      const scale = MathUtils.randFloat(0.02, 0.08);

      // Random rotation
      // eslint-disable-next-line react-hooks/purity
      const rotation = [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI];

      temp.push({ pos: [x, y, z], scale, rotation, speed: MathUtils.randFloat(0.0001, 0.0005) });
    }
    return temp;
  }, []);

  useFrame(() => {
    if (isLive || !meshRef.current) return;

    // Let's just rotate the mesh itself for the visual effect of orbit
    meshRef.current.rotation.y += 0.0001;
  });

  // Update instances when asteroids data changes
  useEffect(() => {
    if (!meshRef.current) return;

    const dummy = new Object3D();
    asteroids.forEach((data, i) => {
      dummy.position.set(data.pos[0] as number, data.pos[1] as number, data.pos[2] as number);
      dummy.scale.setScalar(data.scale as number);
      // @ts-expect-error - rotation is an array spread
      dummy.rotation.set(...data.rotation);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [asteroids]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#888888" roughness={0.8} metalness={0.2} />
    </instancedMesh>
  );
};
