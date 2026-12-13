import { Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Vector3, Vector4 } from 'three';
import type { Group, Mesh, MeshStandardMaterial } from 'three';
import { useTexture } from '@react-three/drei';
import type { PlanetData } from '../../data/bodies';
import { AU_SCALE, getMoonPosition, getPlanetPosition } from '../../utils/astronomy';
import { useTime } from '../../hooks/useTime';
import { mapCoordinates, mapDirection, setPlanetOrientation } from '../../utils/planetOrientation';
import { Orbit } from './Orbit';
import { Ring } from './Ring';
import { createRingShadow } from './ringShadow';
import { Moon } from './Moon';
import { Atmosphere } from './Atmosphere';
import { surfaceMaps } from '../../data/surfaces';
import { useCloseSurfaceMap } from '../../hooks/useCloseSurfaceMap';
import { CloseSurfaceMap } from './CloseSurfaceMap';
import { EarthLayers } from './EarthLayers';
import { SunDirectionGuide } from './SunDirectionGuide';
import { BodyLabel } from './BodyLabel';
import { setColorTexture } from './useColorTexture';
import { applySolarShadow } from './solarShadow';

// Readable limb profiles for the rendered globe sizes.
const olympusMarker = mapDirection(18.65, -133.8, new Vector3());
const atmosphereProfiles: Record<string, { thickness: number; density: number; twilight?: string }> = {
  venus: { thickness: 0.075, density: 5.2 },
  earth: { thickness: 0.02, density: 10.3, twilight: '#f99b59' },
  mars: { thickness: 0.04, density: 2.5 },
};

export const Planet = ({ data }: { data: PlanetData }) => {
  const groupRef = useRef<Group>(null);
  const orientationRef = useRef<Group>(null);
  const orientationTime = useRef<number | null>(null);
  const { timeRef, isTrueScale, setFocusedBody, focusedBody, showLabels, showSunDirection, setObserverLocation, setViewMode } = useTime();
  const isFocused = focusedBody === data.id;
  const casters = useMemo(() => (data.moons ?? []).map(() => new Vector4()), [data.moons]);

  useFrame(() => {
    const date = timeRef.current;
    groupRef.current?.position.set(...getPlanetPosition(data.astronomyBody, date));
    const timestamp = date.getTime();
    if (orientationRef.current && orientationTime.current !== timestamp) {
      setPlanetOrientation(data.astronomyBody, date, orientationRef.current.quaternion, data.textureCenterLongitude);
      orientationTime.current = timestamp;
    }
    data.moons?.forEach((moon, index) => {
      const caster = casters[index];
      const [x, y, z] = getMoonPosition(data.astronomyBody, moon, date);
      const radius = isTrueScale ? moon.radius / 149_600_000 * AU_SCALE : moon.radius * 0.00002;
      caster.set(x, y, z, radius);
    });
  }, -2);

  const size = isTrueScale ? (data.radius / 149600000) * AU_SCALE : data.radius * 0.00002;
  const framingRadius = size * (data.rings?.outerRadius ?? 1);
  const atmosphere = atmosphereProfiles[data.id];

  const handlePlanetClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 5) return;
    if (data.id === 'earth' && isFocused && orientationRef.current) {
      const point = orientationRef.current.worldToLocal(event.point.clone());
      setObserverLocation({ ...mapCoordinates(point), timeZone: 'UTC' });
    } else {
      setFocusedBody(data.id);
    }
  };

  return (
    <group>
      <group ref={groupRef}>
        <group ref={orientationRef} onClick={handlePlanetClick}>
          <PlanetSurface data={data} size={size} isFocused={isFocused} casters={casters} />

          {data.id === 'mars' && isFocused && <mesh position={olympusMarker.clone().multiplyScalar(size * 1.025)} onClick={(event) => {
            event.stopPropagation();
            if (event.delta <= 5) setViewMode('mars-terrain');
          }}>
            <octahedronGeometry args={[size * 0.024]} />
            <meshBasicMaterial color="#f6cf93" toneMapped={false} />
          </mesh>}

          {data.id === 'earth' && isFocused && <Suspense fallback={null}><EarthLayers radius={size} /></Suspense>}

          {data.atmosphereColor && atmosphere && (
            <Atmosphere radius={size} color={data.atmosphereColor} {...atmosphere} />
          )}

          {data.rings && <Ring planetRadius={size} {...data.rings} />}
        </group>

        {showSunDirection && isFocused && <SunDirectionGuide body={data.astronomyBody} radius={size} />}

        {data.moons?.map((moon) => (
          <Moon key={moon.id} data={moon} parentBody={data.astronomyBody} parentRadius={size} />
        ))}

        {showLabels && isFocused && (
          <BodyLabel name={data.name} radius={framingRadius} />
        )}
      </group>
      <Orbit
        body={data.astronomyBody}
        color={data.color}
        highlighted={isFocused}
        hasFocus={focusedBody !== null}
        anchor={groupRef}
        framingRadius={framingRadius}
      />
    </group>
  );
};

interface PlanetSurfaceProps {
  data: PlanetData;
  size: number;
  isFocused: boolean;
  casters: Vector4[];
}

const PlanetSurface = ({ data, size, isFocused, casters }: PlanetSurfaceProps) => {
  const mesh = useRef<Mesh>(null);
  const earthDetail = useCloseSurfaceMap(mesh, isFocused && data.id === 'earth', size);
  const textureUrls = useMemo(() => ({
    albedo: data.id === 'earth' ? surfaceMaps.earth : data.textureUrl,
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
  const surfaceShader: MeshStandardMaterial['onBeforeCompile'] = (shader, renderer) => {
    ringShadow?.(shader, renderer);
    applySolarShadow(shader, casters);
  };
  const cloudShader: MeshStandardMaterial['onBeforeCompile'] = (shader, renderer) => {
    invertCloudMask(shader, renderer);
    applySolarShadow(shader, casters);
  };

  const segments = isFocused ? 96 : 32;

  return (
    <>
      <mesh ref={mesh} scale={size}>
        <sphereGeometry args={[1, segments, segments / 2]} />
        <meshPhysicalMaterial
          map={maps.albedo}
          bumpMap={maps.bump}
          bumpScale={size * 0.018}
          onBeforeCompile={surfaceShader}
          customProgramCacheKey={() => `planet:${Boolean(ringShadow)}:${casters.length}`}
          roughness={0.91}
          clearcoat={maps.specular ? 0.63 : 0}
          clearcoatMap={maps.specular}
          clearcoatRoughness={0.31}
        >
          {earthDetail && <Suspense fallback={null}><CloseSurfaceMap url={surfaceMaps.earthClose} /></Suspense>}
        </meshPhysicalMaterial>
      </mesh>

      {maps.cloudMask && (
        <mesh raycast={() => null} renderOrder={1}>
          <sphereGeometry args={[size * 1.008, segments, segments / 2]} />
          <meshStandardMaterial
            color="#e7f2ff"
            alphaMap={maps.cloudMask}
            onBeforeCompile={cloudShader}
            customProgramCacheKey={() => `clouds:${casters.length}`}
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
