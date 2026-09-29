import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { SphereGeometry } from 'three';
import * as THREE from 'three';
import { useTime } from '../../hooks/useTime';
import { BodyLabel } from './BodyLabel';

interface SunProps {
  meshRef?: React.Ref<THREE.Mesh>;
}

export const Sun = ({ meshRef }: SunProps) => {
  const internalRef = useRef<THREE.Mesh>(null);
  // We need to handle both callback refs and object refs if we want to support both
  // But for now, we can just use the passed ref if it exists, or internal
  // However, merging refs is cleaner.

  // Simple approach: Use internal ref for the mesh, and sync to external ref
  useEffect(() => {
    if (!meshRef) return;

    if (typeof meshRef === 'function') {
      meshRef(internalRef.current);
    } else {
      // We are syncing refs
      // eslint-disable-next-line react-hooks/immutability
      meshRef.current = internalRef.current;
    }
  }, [meshRef]);

  const ref = internalRef;
  const { isTrueScale, setFocusedBody, focusedBody, showLabels } = useTime();
  const texture = useTexture('https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/sunmap.jpg');

  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.y += 0.001;
    }
  });

  // Approximate NASA nominal mean radius: 695,700 km.
  const trueScaleSize = (695700 / 149600000) * 20;
  const visualScaleSize = 2;
  const size = isTrueScale ? trueScaleSize : visualScaleSize;

  // Memoize geometry to prevent recreation on every render
  const geometry = useMemo(() => new SphereGeometry(size, 64, 64), [size]);

  // Dispose geometry when it changes
  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <group>
      <mesh
        ref={ref}
        onClick={(e) => { e.stopPropagation(); setFocusedBody('sun'); }}
        castShadow={false}
        receiveShadow={false}
        geometry={geometry}
      >
        <meshBasicMaterial
          map={texture}
          toneMapped={false}
          color="#ffdd88"
        />
      </mesh>

      {showLabels && focusedBody === 'sun' && (
        <BodyLabel name="Sun" position={[0, size + 0.12, 0]} />
      )}

      {/* Main light source with enhanced shadow settings */}
      <pointLight
        castShadow
        intensity={2}
        distance={2000}
        decay={0}
        shadow-mapSize={[4096, 4096]}
        shadow-camera-near={0.1}
        shadow-camera-far={2000}
        shadow-bias={-0.00001}
        shadow-normalBias={0.02}
        shadow-radius={2}
      />
    </group>
  );
};
