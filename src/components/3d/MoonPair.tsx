import { Suspense, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { surfaceMaps } from '../../data/surfaces';
import type { MoonPerspective } from '../../utils/moonPerspectives';
import { useColorTexture } from './useColorTexture';

const vertexShader = `
  varying vec2 moonUv;
  varying vec3 moonNormal;
  void main() {
    moonUv = uv;
    moonNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D lunarMap;
  uniform vec3 sunlight;
  varying vec2 moonUv;
  varying vec3 moonNormal;
  void main() {
    vec3 surface = texture2D(lunarMap, moonUv).rgb;
    float direct = max(0.0, dot(normalize(moonNormal), sunlight));
    float brightness = 0.065 + 1.2 * pow(direct, 0.72);
    gl_FragColor = vec4(surface * brightness, 1.0);
    #include <colorspace_fragment>
  }
`;

const MoonDisk = ({ view, x, radius }: { view: MoonPerspective; x: number; radius: number }) => {
  const map = useColorTexture(surfaceMaps.moon);
  const uniforms = useMemo(() => ({
    lunarMap: { value: map },
    sunlight: { value: view.sunlight },
  }), [map, view.sunlight]);
  const angle = view.northAngle * Math.PI / 180;
  const marker = radius + 7;
  return (
    <>
      <mesh position={[x, 0, 0]} quaternion={view.globe} scale={radius}>
        <sphereGeometry args={[1, 64, 40]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} toneMapped={false} />
      </mesh>
      <mesh position={[x + marker * Math.sin(angle), marker * Math.cos(angle), radius]} rotation={[0, 0, -angle]}>
        <planeGeometry args={[1.6, 6]} />
        <meshBasicMaterial color="#e8c89c" toneMapped={false} />
      </mesh>
    </>
  );
};

const Disks = ({ left, right }: { left: MoonPerspective; right: MoonPerspective }) => {
  const { width, height } = useThree((state) => state.size);
  const range = Math.min(width * 0.21, height * 0.44);
  const reference = Math.max(left.diameterArcmin, right.diameterArcmin);
  return (
    <Suspense fallback={null}>
      <MoonDisk view={left} x={-width / 4} radius={range * left.diameterArcmin / reference} />
      <MoonDisk view={right} x={width / 4} radius={range * right.diameterArcmin / reference} />
    </Suspense>
  );
};

export const MoonPair = ({ left, right }: { left: MoonPerspective; right: MoonPerspective }) => (
  <Canvas aria-hidden frameloop="demand" orthographic dpr={[1, 1.45]} camera={{ position: [0, 0, 500], near: 0.1, far: 1000, zoom: 1 }}>
    <Disks left={left} right={right} />
  </Canvas>
);
