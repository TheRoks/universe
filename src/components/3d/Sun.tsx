import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending } from 'three';
import type { Mesh, ShaderMaterial } from 'three';
import { useTime } from '../../hooks/useTime';
import { AU_SCALE } from '../../utils/astronomy';
import { BodyLabel } from './BodyLabel';
import { useColorTexture } from './useColorTexture';

const surfaceVertex = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vNormal = normalMatrix * normal;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
    #include <logdepthbuf_vertex>
  }
`;

const surfaceFragment = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D photosphere;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    #include <logdepthbuf_fragment>
    vec3 surface = texture2D(photosphere, vUv).rgb;
    float structure = pow(surface.g, 1.6);
    float viewAngle = max(dot(normalize(vNormal), normalize(-vViewPosition)), 0.0);
    float limb = mix(0.42, 1.0, pow(viewAngle, 0.58));
    vec3 temperature = mix(vec3(0.14, 0.012, 0.001), vec3(2.6, 0.71, 0.13), structure);
    gl_FragColor = vec4(temperature * limb, 1.0);
    #include <colorspace_fragment>
  }
`;

const coronaVertex = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 center = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    gl_Position = projectionMatrix * (center + vec4(position.xy, 0.0, 0.0));
    #include <logdepthbuf_vertex>
  }
`;

const coronaFragment = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_fragment>
  uniform float elapsed;
  varying vec2 vUv;

  void main() {
    #include <logdepthbuf_fragment>
    vec2 position = (vUv - 0.5) * 4.8;
    float radius = length(position);
    float height = max(radius - 1.0, 0.0);
    float angle = atan(position.y, position.x) + elapsed * 0.025;
    float sweep = angle + height * (0.15 + 0.32 * sin(3.0 * angle));
    float streamers = 0.52 + 0.26 * sin(3.0 * sweep) + 0.16 * sin(11.0 * sweep + 1.5);
    float filaments = 0.88 + 0.12 * sin(49.0 * sweep + 7.0 * height + sin(9.0 * sweep));
    float chromosphere = 0.73 * exp(-height * 30.0);
    float corona = streamers * filaments * exp(-height * (8.0 - 4.0 * streamers));
    float outerFade = 1.0 - smoothstep(1.7, 2.4, radius);
    vec3 color = mix(vec3(1.7, 0.44, 0.09), vec3(0.8, 0.13, 0.03), smoothstep(0.0, 0.82, height));
    gl_FragColor = vec4(color, (chromosphere + corona * 0.44) * outerFade);
    #include <colorspace_fragment>
  }
`;

export const Sun = () => {
  const surfaceRef = useRef<Mesh>(null);
  const coronaRef = useRef<ShaderMaterial>(null);
  const { isTrueScale, isPlaying, setFocusedBody, focusedBody, showLabels } = useTime();
  const texture = useColorTexture('https://raw.githubusercontent.com/jeromeetienne/threex.planets/master/images/sunmap.jpg');
  const surfaceUniforms = useMemo(() => ({ photosphere: { value: texture } }), [texture]);
  const coronaUniforms = useMemo(() => ({ elapsed: { value: 0 } }), []);
  const radius = isTrueScale ? (695700 / 149600000) * AU_SCALE : 2;

  useFrame((_state, delta) => {
    if (!isPlaying || !surfaceRef.current) return;
    surfaceRef.current.rotation.y += delta * 0.06;
    if (coronaRef.current) coronaRef.current.uniforms.elapsed.value += delta;
  });

  return (
    <group>
      <mesh ref={surfaceRef} onClick={(event) => { event.stopPropagation(); setFocusedBody('sun'); }}>
        <sphereGeometry args={[radius, 64, 48]} />
        <shaderMaterial
          uniforms={surfaceUniforms}
          vertexShader={surfaceVertex}
          fragmentShader={surfaceFragment}
          toneMapped={false}
        />
      </mesh>

      <mesh renderOrder={1} raycast={() => null}>
        <planeGeometry args={[radius * 4.8, radius * 4.8]} />
        <shaderMaterial
          ref={coronaRef}
          uniforms={coronaUniforms}
          vertexShader={coronaVertex}
          fragmentShader={coronaFragment}
          toneMapped={false}
          depthWrite={false}
          blending={AdditiveBlending}
          transparent
        />
      </mesh>

      {showLabels && focusedBody === 'sun' && (
        <BodyLabel name="Sun" radius={radius * 1.12} />
      )}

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
