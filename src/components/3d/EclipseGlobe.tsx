import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import type { ObserverLocation } from '../../hooks/useTime';
import { mapDirection } from '../../utils/planetOrientation';
import { getEclipseVectors, getShadowCenter, moonRadiusInEarthRadii, sunRadiusInEarthRadii } from '../../utils/eclipseReplay';
import type { EclipseEdition } from '../../data/eclipseEvents';
import { surfaceMaps } from '../../data/surfaces';
import { useColorTexture } from './useColorTexture';

const vertexShader = `
  varying vec2 mapUv;
  varying vec3 radial;
  void main() {
    mapUv = uv;
    radial = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  varying vec2 mapUv;
  varying vec3 radial;
  uniform sampler2D earthMap;
  uniform vec3 sunVector;
  uniform vec3 moonVector;
  uniform float solarRadius;
  uniform float lunarRadius;
  void main() {
    vec3 surface = normalize(radial);
    vec3 light = sunVector - surface;
    vec3 toMoon = moonVector - surface;
    vec3 sunDir = normalize(light);
    vec3 moonDir = normalize(toMoon);
    float elevation = dot(surface, sunDir);
    float separation = atan(length(cross(sunDir, moonDir)), dot(sunDir, moonDir));
    float inner = abs(atan(lunarRadius / length(toMoon)) - atan(solarRadius / length(light)));
    float outer = atan(lunarRadius / length(toMoon)) + atan(solarRadius / length(light));
    float shadow = (1.0 - smoothstep(inner, outer, separation)) * smoothstep(0.0, 0.02, elevation);
    vec3 albedo = texture2D(earthMap, mapUv).rgb;
    float daylight = 0.14 + 0.86 * smoothstep(-0.02, 0.55, elevation);
    vec3 color = mix(albedo * daylight, albedo * 0.045 + vec3(0.007, 0.012, 0.026), shadow);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const GlobeSurface = ({ date, location, edition }: { date: Date; location: ObserverLocation; edition: EclipseEdition }) => {
  const map = useColorTexture(surfaceMaps.earthClose);
  const vectors = useMemo(() => getEclipseVectors(date), [date]);
  const path = useMemo(() => {
    const points = [];
    for (let timestamp = edition.start; timestamp <= edition.end; timestamp += 120_000) {
      const { sun, moon } = getEclipseVectors(new Date(timestamp));
      const center = getShadowCenter(sun, moon);
      if (center) points.push(center.multiplyScalar(1.002));
    }
    return points;
  }, [edition]);
  const pin = mapDirection(location.latitude, location.longitude, new Vector3()).multiplyScalar(1.014);
  const uniforms = useMemo(() => ({
    earthMap: { value: map },
    sunVector: { value: vectors.sun },
    moonVector: { value: vectors.moon },
    solarRadius: { value: sunRadiusInEarthRadii },
    lunarRadius: { value: moonRadiusInEarthRadii },
  }), [map, vectors]);

  return (
    <>
      <mesh>
        <sphereGeometry args={[1, 128, 64]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
      </mesh>
      {path.length > 1 && <Line points={path} color="#f0bd80" transparent opacity={0.75} depthWrite={false} lineWidth={1.3} />}
      <mesh position={pin}>
        <sphereGeometry args={[0.019, 16, 8]} />
        <meshBasicMaterial color="#a6fffa" />
      </mesh>
    </>
  );
};

export const EclipseGlobe = ({ date, location, edition }: { date: Date; location: ObserverLocation; edition: EclipseEdition }) => (
  <Canvas aria-label="Rotatable Earth with the moving eclipse shadow" frameloop="demand" dpr={[1, 1.5]}
    camera={{ position: [2.95, 1.15, -0.75], fov: 48, near: 0.01, far: 20 }}>
    <Suspense fallback={null}><GlobeSurface date={date} location={location} edition={edition} /></Suspense>
    <OrbitControls enablePan={false} minDistance={1.45} maxDistance={5} />
  </Canvas>
);
