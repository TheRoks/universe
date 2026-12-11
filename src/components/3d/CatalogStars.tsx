import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending } from 'three';
import type { ShaderMaterial } from 'three';
import catalog from '../../data/brightStars.json';
import { equatorialDirection } from '../../utils/skyDome';

const radius = 8_000;

const vertexShader = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute float magnitude;
  uniform float pixelRatio;
  varying float vBrightness;

  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vBrightness = clamp(pow(2.512, -magnitude * 0.49), 0.014, 1.45);
    gl_PointSize = (2.15 + 3.8 * sqrt(vBrightness)) * pixelRatio;
    #include <logdepthbuf_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_fragment>
  varying float vBrightness;

  void main() {
    #include <logdepthbuf_fragment>
    vec2 offset = (gl_PointCoord - 0.5) * 2.0;
    float radiusSquared = dot(offset, offset);
    float envelope = 1.0 - smoothstep(0.52, 1.0, radiusSquared);
    float core = exp(-8.0 * radiusSquared);
    float halo = exp(-3.2 * radiusSquared) * smoothstep(0.28, 1.05, vBrightness);
    float diffraction = exp(-24.0 * min(abs(offset.x), abs(offset.y)) - 2.8 * radiusSquared);
    float highlight = diffraction * smoothstep(0.65, 1.1, vBrightness) * 0.11;
    float alpha = min(1.0, vBrightness * (1.45 * core + 0.17 * halo) + highlight) * envelope;
    gl_FragColor = vec4(vec3(0.78, 0.87, 1.0), alpha);
    #include <colorspace_fragment>
  }
`;

const createCatalogBuffers = () => {
  const positions = new Float32Array(catalog.stars.length * 3);
  const magnitudes = new Float32Array(catalog.stars.length);
  catalog.stars.forEach((star, index) => {
    equatorialDirection(star.raDeg, star.decDeg).multiplyScalar(radius).toArray(positions, index * 3);
    magnitudes[index] = star.magnitude;
  });
  return { positions, magnitudes };
};

export const CatalogStars = () => {
  const { positions, magnitudes } = useMemo(() => createCatalogBuffers(), []);
  const uniforms = useMemo(() => ({ pixelRatio: { value: 1 } }), []);
  const material = useRef<ShaderMaterial>(null);

  useFrame(({ gl }) => {
    if (material.current) material.current.uniforms.pixelRatio.value = gl.getPixelRatio();
  });

  return (
    <points raycast={() => null} renderOrder={-40}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-magnitude" args={[magnitudes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        blending={AdditiveBlending}
        depthWrite={false}
        transparent
        toneMapped={false}
      />
    </points>
  );
};
