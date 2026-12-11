import { useTexture } from '@react-three/drei';
import { useMemo } from 'react';
import { DoubleSide } from 'three';
import { ringOpacity } from './ringShadow';
import { useColorTexture } from './useColorTexture';

const vertexShader = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vLocalPosition;
  varying vec3 vLocalSun;
  varying vec3 vLocalObserver;

  void main() {
    vec3 center = modelViewMatrix[3].xyz;
    mat3 localAxes = transpose(mat3(modelViewMatrix));
    vLocalSun = normalize(localAxes * (viewMatrix[3].xyz - center));
    vLocalObserver = normalize(localAxes * -center);
    vLocalPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D ringColor;
  uniform sampler2D ringMask;
  uniform float innerRadius;
  uniform float outerRadius;
  varying vec3 vLocalPosition;
  varying vec3 vLocalSun;
  varying vec3 vLocalObserver;
  ${ringOpacity}

  void main() {
    #include <logdepthbuf_fragment>
    float distance = length(vLocalPosition.xy);
    float radial = (outerRadius - distance) / (outerRadius - innerRadius);
    vec2 sampleUv = vec2(radial, 0.5);
    vec3 color = texture2D(ringColor, sampleUv).rgb;
    float opacity = sampleRingOpacity(ringMask, distance, innerRadius, outerRadius);

    // Cast the planet's shadow analytically in planet-radius units.
    float alongSun = dot(vLocalPosition, vLocalSun);
    float shadowDistance = length(vLocalPosition - vLocalSun * alongSun);
    float shadow = alongSun < 0.0 ? smoothstep(0.96, 1.04, shadowDistance) : 1.0;
    float incidence = abs(vLocalSun.z);
    float reflected = 0.2 + 0.8 * sqrt(incidence);
    float transmitted = 0.19 + 0.42 * (1.0 - opacity);
    float scattering = vLocalSun.z * vLocalObserver.z > 0.0 ? reflected : transmitted;
    float brightness = 0.035 + scattering * shadow;

    gl_FragColor = vec4(color * brightness, opacity * 0.94);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface RingProps {
  planetRadius: number;
  innerRadius: number;
  outerRadius: number;
  textureUrl: string;
  maskUrl: string;
}

export const Ring = ({ planetRadius, innerRadius, outerRadius, textureUrl, maskUrl }: RingProps) => {
  const color = useColorTexture(textureUrl);
  const mask = useTexture(maskUrl);
  const uniforms = useMemo(() => ({
    ringColor: { value: color },
    ringMask: { value: mask },
    innerRadius: { value: innerRadius },
    outerRadius: { value: outerRadius },
  }), [color, mask, innerRadius, outerRadius]);

  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} scale={planetRadius}>
      <ringGeometry args={[innerRadius, outerRadius, 128, 12]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={DoubleSide}
        transparent
        depthWrite={false}
        forceSinglePass
      />
    </mesh>
  );
};
