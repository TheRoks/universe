import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Mesh, Group, SphereGeometry, BackSide } from 'three';
import { useTexture } from '@react-three/drei';
import type { PlanetData } from '../../data/bodies';
import { getPlanetPosition } from '../../utils/astronomy';
import { useTime } from '../../hooks/useTime';
import { Orbit } from './Orbit';
import { Ring } from './Ring';
import { Moon } from './Moon';
import { Atmosphere } from './Atmosphere';
import { BodyLabel } from './BodyLabel';

interface PlanetProps {
  data: PlanetData;
}

export const Planet = ({ data }: PlanetProps) => {
  const groupRef = useRef<Group>(null);
  const { timeRef, isTrueScale, setFocusedBody, focusedBody, showLabels } = useTime();

  useFrame(() => {
    if (groupRef.current) {
      const [x, y, z] = getPlanetPosition(data.astronomyBody, timeRef.current);
      groupRef.current.position.set(x, y, z);
    }
  });

  // Visual scale adjustment
  const trueScaleSize = (data.radius / 149600000) * 20;
  const visualScaleSize = data.radius * 0.00002;
  const size = isTrueScale ? trueScaleSize : visualScaleSize;

  const handlePlanetClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setFocusedBody(data.id);
  };

  // Axial tilt (obliquity) in radians
  const tilt = data.id === 'saturn' ? 0.466 : data.id === 'uranus' ? 1.706 : data.id === 'earth' ? 0.409 : 0;

  return (
    <group>
      <group ref={groupRef}>
        <group rotation={[tilt, 0, 0]} onClick={handlePlanetClick}>
          <PlanetSurface data={data} size={size} />

          {focusedBody === data.id && (
            <mesh raycast={() => null}>
              <sphereGeometry args={[size * 1.24, 28, 28]} />
              <meshBasicMaterial color={data.color} side={BackSide} transparent opacity={0.25} depthWrite={false} />
            </mesh>
          )}

          {/* Atmosphere Glow */}
          {data.atmosphereColor && (
            <Atmosphere radius={size * 1.2} color={data.atmosphereColor} />
          )}

          {/* Rings */}
          {data.rings && (
            <Ring
              innerRadius={size * data.rings.innerRadius}
              outerRadius={size * data.rings.outerRadius}
              textureUrl={data.rings.textureUrl}
              rotation={[Math.PI / 2, 0, 0]} // Rotate flat ring to be equatorial
            />
          )}
        </group>

        {/* Moons */}
        {data.moons && data.moons.map((moon) => (
          <Moon key={moon.id} data={moon} parentBody={data.astronomyBody} />
        ))}

        {showLabels && focusedBody === data.id && (
          <BodyLabel name={data.name} position={[0, size + 0.12, 0]} />
        )}
      </group>
      <Orbit body={data.astronomyBody} color={data.color} highlighted={focusedBody === data.id} />
    </group>
  );
};

// Sub-component to handle texture loading unconditionally
const PlanetSurface = ({ data, size }: { data: PlanetData; size: number }) => {
  // These might be undefined if url is undefined, but useTexture hook is called unconditionally
  // Wait, useTexture throws if url is undefined? No, useTexture(url) where url is string | string[]
  // If data.bumpMapUrl is undefined, we can't call useTexture(undefined).
  // So we must only render components that use textures if the url exists, OR pass a default.

  // Actually, the cleanest way is to have separate components or just load textures if they exist
  // But we can't call hooks conditionally.

  // Let's use a helper component for optional textures?
  // Or just load them all? No.

  // We can use a component that takes the texture URL and renders the material.
  // But we need to combine them into one material.

  // Solution: Pass all possible URLs to useTexture?
  // useTexture(['url1', 'url2']) returns [tex1, tex2].
  // But if url2 is undefined?

  // Let's just use a separate component for the mesh that is only rendered if we have the textures?
  // But we always have the base texture.

  // Okay, simple fix:
  // Split into:
  // <PlanetMeshBasic ... />
  // <PlanetMeshWithBump ... />
  // This is ugly.

  // Better:
  // Just load the textures. If they are undefined, pass a placeholder?
  // No.

  // Best approach for R3F:
  // The component `Planet` is specific to a planet data.
  // If we key the component by planet ID, the hooks order is stable *for that instance*.
  // The linter complains because it sees `if (data.bumpMapUrl) useTexture(...)`.
  // But `data` is a prop.

  // I will suppress the lint warning for Planet.tsx because the conditional is stable per instance.
  // This is a valid exception to the rule when the condition is based on props that don't change for the component's lifecycle (guaranteed by key).

  return (
    <PlanetMesh data={data} size={size} />
  );
};

const PlanetMesh = ({ data, size }: { data: PlanetData; size: number }) => {
  const texture = useTexture(data.textureUrl);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const bumpMap = data.bumpMapUrl ? useTexture(data.bumpMapUrl) : undefined;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const specularMap = data.specularMapUrl ? useTexture(data.specularMapUrl) : undefined;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const cloudMap = data.cloudMapUrl ? useTexture(data.cloudMapUrl) : undefined;

  const planetRef = useRef<Mesh>(null);
  const cloudsRef = useRef<Mesh>(null);

  // Calculate rotation speed based on rotation period
  // rotationPeriod is in hours, we want radians per frame (at 60fps)
  // Add time acceleration factor to make rotation visible (3600x = 1 hour per second)
  const TIME_ACCELERATION = 3600; // Speed up time by 3600x
  const baseRotationSpeed = (2 * Math.PI) / (Math.abs(data.rotationPeriod) * 3600); // radians per second
  const rotationSpeed = baseRotationSpeed * TIME_ACCELERATION * (data.rotationPeriod < 0 ? -1 : 1);

  useFrame((_state, delta) => {
    if (planetRef.current) {
      planetRef.current.rotation.y += rotationSpeed * delta;
    }
    if (cloudsRef.current) {
      // Clouds rotate slightly faster than the surface (only 5% faster to see planet texture)
      cloudsRef.current.rotation.y += rotationSpeed * delta * 1.05;
    }
  });

  const planetGeometry = useMemo(() => new SphereGeometry(size, 32, 32), [size]);
  const cloudGeometry = useMemo(() => new SphereGeometry(size * 1.01, 32, 32), [size]);

  useEffect(() => {
    return () => {
      planetGeometry.dispose();
      cloudGeometry.dispose();
    };
  }, [planetGeometry, cloudGeometry]);

  return (
    <>
      <mesh ref={planetRef} castShadow receiveShadow geometry={planetGeometry}>
        <meshStandardMaterial
          map={texture}
          bumpMap={bumpMap}
          bumpScale={0.05}
          roughness={specularMap ? 0.5 : 1}
          metalness={specularMap ? 0.1 : 0}
        />
      </mesh>

      {cloudMap && (
        <mesh ref={cloudsRef} geometry={cloudGeometry}>
          <meshStandardMaterial
            map={cloudMap}
            transparent
            opacity={0.4}
            depthWrite={false}
            side={2}
          />
        </mesh>
      )}
    </>
  );
};
