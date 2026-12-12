import { useMemo } from 'react';
import { AdditiveBlending, Vector3 } from 'three';
import { useTime } from '../../hooks/useTime';
import { mapDirection } from '../../utils/planetOrientation';
import { useColorTexture } from './useColorTexture';

const vertexShader = `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 mapUv;
  varying vec3 radial;
  varying vec3 center;
  void main() {
    mapUv = uv;
    radial = mat3(modelViewMatrix) * position;
    center = modelViewMatrix[3].xyz;
    vec3 point = center + radial;
    gl_Position = projectionMatrix * vec4(point, 1.0);
    #include <logdepthbuf_vertex>
  }
`;

const fragmentShader = `
  uniform sampler2D nightMap;
  uniform bool showTerminator;
  varying vec2 mapUv;
  varying vec3 radial;
  varying vec3 center;
  #include <logdepthbuf_pars_fragment>
  void main() {
    #include <logdepthbuf_fragment>
    float sun = dot(normalize(radial), normalize(viewMatrix[3].xyz - center));
    float light = texture2D(nightMap, mapUv).r;
    float night = (1.0 - smoothstep(-0.15, -0.025, sun)) * light;
    float width = max(fwidth(sun), 0.0015);
    float line = showTerminator ? 1.0 - smoothstep(0.0, width * 1.75, abs(sun)) : 0.0;
    gl_FragColor = vec4(vec3(1.0, 0.69, 0.37) * night + vec3(0.27, 0.79, 0.91) * line * 0.28, 1.0);
    #include <colorspace_fragment>
  }
`;

export const EarthLayers = ({ radius }: { radius: number }) => {
  const { observerLocation, showEarthTerminator } = useTime();
  const map = useColorTexture(`${import.meta.env.BASE_URL}textures/earth-night-2016.jpg`);
  const uniforms = useMemo(() => ({ nightMap: { value: map }, showTerminator: { value: showEarthTerminator } }), [map, showEarthTerminator]);
  const pin = observerLocation && mapDirection(observerLocation.latitude, observerLocation.longitude, new Vector3()).multiplyScalar(radius * 1.026);

  return (
    <>
      <mesh raycast={() => null} renderOrder={0}>
        <sphereGeometry args={[radius * 1.004, 96, 48]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>
      {pin && (
        <mesh position={pin} raycast={() => null}>
          <sphereGeometry args={[radius * 0.017, 16, 8]} />
          <meshBasicMaterial color="#83f6ff" toneMapped={false} />
        </mesh>
      )}
    </>
  );
};
