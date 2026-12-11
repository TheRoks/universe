import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import type { Group, Mesh, MeshStandardMaterial } from 'three';
import { useTexture } from '@react-three/drei';
import type { PlanetData } from '../../data/bodies';
import { AU_SCALE, getPlanetPosition } from '../../utils/astronomy';
import { useTime } from '../../hooks/useTime';
import { Orbit } from './Orbit';
import { Ring } from './Ring';
import { createRingShadow } from './ringShadow';
import { Moon } from './Moon';
import { Atmosphere } from './Atmosphere';
import { BodyLabel } from './BodyLabel';
import { setColorTexture } from './useColorTexture';

// Readable limb profiles for the rendered globe sizes.
const atmosphereProfiles: Record<string, { thickness: number; density: number }> = {
  venus: { thickness: 0.075, density: 5.2 },
  earth: { thickness: 0.05, density: 6.5 },
  mars: { thickness: 0.04, density: 2.5 },
};

export const Planet = ({ data }: { data: PlanetData }) => {
  const groupRef = useRef<Group>(null);
  const { timeRef, isTrueScale, setFocusedBody, focusedBody, showLabels } = useTime();
  const isFocused = focusedBody === data.id;

  useFrame(() => {
    groupRef.current?.position.set(...getPlanetPosition(data.astronomyBody, timeRef.current));
  });

  const size = isTrueScale ? (data.radius / 149600000) * AU_SCALE : data.radius * 0.00002;
  const tilt = data.id === 'saturn' ? 0.466 : data.id === 'uranus' ? 1.706 : data.id === 'earth' ? 0.409 : 0;
  const atmosphere = atmosphereProfiles[data.id];

  const handlePlanetClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    setFocusedBody(data.id);
  };

  return (
    <group>
      <group ref={groupRef}>
        <group rotation={[tilt, 0, 0]} onClick={handlePlanetClick}>
          <PlanetSurface data={data} size={size} isFocused={isFocused} />

          {data.atmosphereColor && atmosphere && (
            <Atmosphere radius={size} color={data.atmosphereColor} {...atmosphere} />
          )}

          {data.rings && <Ring planetRadius={size} {...data.rings} />}
        </group>

        {data.moons?.map((moon) => (
          <Moon key={moon.id} data={moon} parentBody={data.astronomyBody} />
        ))}

        {showLabels && isFocused && (
          <BodyLabel name={data.name} radius={size * (data.rings?.outerRadius ?? 1)} />
        )}
      </group>
      <Orbit body={data.astronomyBody} color={data.color} highlighted={isFocused} hasFocus={focusedBody !== null} />
    </group>
  );
};

const PlanetSurface = ({ data, size, isFocused }: { data: PlanetData; size: number; isFocused: boolean }) => {
  const textureUrls = useMemo(() => ({
    albedo: data.textureUrl,
    ...(data.bumpMapUrl && { bump: data.bumpMapUrl }),
    ...(data.specularMapUrl && { specular: data.specularMapUrl }),
    ...(data.cloudMapUrl && { cloudMask: data.cloudMapUrl }),
    ...(data.rings && { ringMask: data.rings.maskUrl }),
  }), [data]);
  const maps = useTexture(textureUrls);
  useLayoutEffect(() => setColorTexture(maps.albedo), [maps.albedo]);
  const ringShadow = useMemo(() => {
    if (!data.rings || !maps.ringMask) return undefined;
    return createRingShadow(maps.ringMask, data.rings.innerRadius, data.rings.outerRadius);
  }, [data.rings, maps.ringMask]);

  const surfaceRef = useRef<Mesh>(null);
  const cloudsRef = useRef<Mesh>(null);
  const { isPlaying } = useTime();
  const rotationSpeed = (2 * Math.PI) / data.rotationPeriod;
  const segments = isFocused ? 72 : 32;

  useFrame((_state, delta) => {
    if (!isPlaying) return;
    if (surfaceRef.current) surfaceRef.current.rotation.y += rotationSpeed * delta;
    if (cloudsRef.current) cloudsRef.current.rotation.y += rotationSpeed * delta * 1.05;
  });

  return (
    <>
      <mesh ref={surfaceRef} scale={size} castShadow receiveShadow>
        <sphereGeometry args={[1, segments, segments / 2]} />
        <meshPhysicalMaterial
          map={maps.albedo}
          bumpMap={maps.bump}
          bumpScale={size * 0.018}
          onBeforeCompile={ringShadow}
          roughness={0.91}
          clearcoat={maps.specular ? 0.75 : 0}
          clearcoatMap={maps.specular}
          clearcoatRoughness={0.23}
        />
      </mesh>

      {maps.cloudMask && (
        <mesh ref={cloudsRef} raycast={() => null} renderOrder={1}>
          <sphereGeometry args={[size * 1.008, segments, segments / 2]} />
          <meshStandardMaterial
            color="#e7f2ff"
            alphaMap={maps.cloudMask}
            onBeforeCompile={invertCloudMask}
            transparent
            opacity={0.68}
            depthWrite={false}
          />
        </mesh>
      )}
    </>
  );
};

const invertCloudMask: MeshStandardMaterial['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <alphamap_fragment>', `
    #ifdef USE_ALPHAMAP
      diffuseColor.a *= 1.0 - texture2D(alphaMap, vAlphaMapUv).g;
    #endif
  `);
};
