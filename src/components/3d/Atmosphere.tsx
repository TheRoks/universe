import { useMemo } from 'react';
import { AdditiveBlending, Color } from 'three';

const vertexShader = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vViewPosition;
  varying vec3 vViewCenter;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = viewPosition.xyz;
    vViewCenter = modelViewMatrix[3].xyz;
    gl_Position = projectionMatrix * viewPosition;
    #include <logdepthbuf_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_fragment>
  uniform vec3 tint;
  uniform vec3 twilightTint;
  uniform float radius;
  uniform float thickness;
  uniform float density;
  varying vec3 vViewPosition;
  varying vec3 vViewCenter;

  void main() {
    #include <logdepthbuf_fragment>
    vec3 ray = normalize(vViewPosition);
    vec3 center = vViewCenter / radius;
    float closest = dot(center, ray);
    vec3 offset = ray * closest - center;
    float impactSquared = dot(offset, offset);
    float outerRadius = 1.0 + thickness;
    float outerSpan = sqrt(max(outerRadius * outerRadius - impactSquared, 0.0));
    float exitPoint = outerSpan;

    // Integrate only the visible atmosphere when the ray reaches the surface.
    if (impactSquared < 1.0) exitPoint = -sqrt(1.0 - impactSquared);
    float entryPoint = max(-outerSpan, -closest);
    float stepSize = max(exitPoint - entryPoint, 0.0) / 5.0;
    vec3 sunDirection = normalize(viewMatrix[3].xyz - vViewCenter);
    float opticalDepth = 0.0;
    float twilightDepth = 0.0;

    for (int i = 0; i < 5; i++) {
      vec3 samplePoint = offset + ray * (entryPoint + (float(i) + 0.5) * stepSize);
      float sampleRadius = max(length(samplePoint), 1.0);
      float height = sampleRadius - 1.0;
      float solarElevation = dot(samplePoint / sampleRadius, sunDirection);
      // Higher air stays lit longer when its line to the Sun clears the solid globe.
      float horizon = -sqrt(1.0 - 1.0 / (sampleRadius * sampleRadius));
      float light = smoothstep(-0.012, 0.12, solarElevation - horizon);
      float sampleDepth = exp(-4.5 * height / thickness) * light * stepSize;
      opticalDepth += sampleDepth;
      // Keep the warm tint near the horizon: from civil dawn to a few degrees above it.
      float twilight = smoothstep(-0.1045, -0.035, solarElevation)
        * (1.0 - smoothstep(0.0, 0.0523, solarElevation));
      twilightDepth += sampleDepth * twilight;
    }

    float forwardScatter = 0.72 + 0.28 * pow(max(dot(ray, sunDirection), 0.0), 2.0);
    float alpha = (1.0 - exp(-opticalDepth * density)) * forwardScatter;
    float twilight = 0.68 * twilightDepth / max(opticalDepth, 0.00001);
    gl_FragColor = vec4(mix(tint, twilightTint, twilight), alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface AtmosphereProps {
  radius: number;
  color: string;
  thickness: number;
  density: number;
  twilight?: string;
}

export const Atmosphere = ({ radius, color, thickness, density, twilight = color }: AtmosphereProps) => {
  const uniforms = useMemo(() => ({
    tint: { value: new Color(color) },
    twilightTint: { value: new Color(twilight) },
    radius: { value: radius },
    thickness: { value: thickness },
    density: { value: density },
  }), [color, radius, thickness, density, twilight]);

  return (
    <mesh raycast={() => null} renderOrder={2}>
      <sphereGeometry args={[radius * (1 + thickness), 48, 32]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
};
