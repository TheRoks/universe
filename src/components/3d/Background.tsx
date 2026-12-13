import { orbitMap } from '../../data/surfaces';
import { useFrame } from '@react-three/fiber';
import { lazy, Suspense, useMemo, useRef } from 'react';
import { BackSide, MathUtils } from 'three';
import type { Group, ShaderMaterial } from 'three';
import { useTime } from '../../hooks/useTime';
import { Constellations } from './Constellations';
import { useColorTexture } from './useColorTexture';

const CatalogStars = lazy(() => import('./CatalogStars').then((module) => ({ default: module.CatalogStars })));

const vertexShader = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D milkyWay;
  uniform float exposure;
  varying vec2 vUv;

  void main() {
    #include <logdepthbuf_fragment>
    // Draw only diffuse galactic structure from the photo. The catalog supplies sharp stars.
    vec3 plate = textureLod(milkyWay, vUv, 3.8).rgb;
    float seam = smoothstep(0.0, 0.065, min(vUv.x, 1.0 - vUv.x));
    if (seam < 1.0) {
      vec3 leftEdge = textureLod(milkyWay, vec2(0.015, vUv.y), 3.8).rgb;
      vec3 rightEdge = textureLod(milkyWay, vec2(0.985, vUv.y), 3.8).rgb;
      plate = mix((leftEdge + rightEdge) * 0.5, plate, seam);
    }
    float luminance = dot(plate, vec3(0.2126, 0.7152, 0.0722));
    vec3 dust = mix(luminance * vec3(0.75, 0.86, 1.12), plate, 0.64);
    dust /= 1.0 + 5.0 * luminance;
    float poleFade = smoothstep(0.006, 0.075, min(vUv.y, 1.0 - vUv.y));
    vec3 sky = vec3(0.0014, 0.0024, 0.0054) + dust * exposure * poleFade;
    gl_FragColor = vec4(sky, 1.0);
    #include <colorspace_fragment>
  }
`;

export const Background = () => {
  const texture = useColorTexture(orbitMap('stars-milky-way'));
  const uniforms = useMemo(() => ({ milkyWay: { value: texture }, exposure: { value: 0.38 } }), [texture]);
  const sky = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const { focusedBody } = useTime();

  useFrame(({ camera }, delta) => {
    // Only camera rotation changes the view of distant stars.
    sky.current?.position.copy(camera.position);
    if (!material.current) return;
    const uniform = material.current.uniforms.exposure;
    uniform.value = MathUtils.damp(uniform.value, focusedBody ? 0.19 : 0.38, 4, delta);
  });

  return (
    <group ref={sky}>
      <mesh raycast={() => null} renderOrder={-50}>
        <sphereGeometry args={[8_500, 48, 32]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          side={BackSide}
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
        />
      </mesh>
      <Suspense fallback={null}><CatalogStars /></Suspense>
      <Constellations />
    </group>
  );
};
