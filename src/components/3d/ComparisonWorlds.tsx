import { useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { TextureLoader } from 'three';
import type { Texture } from 'three';
import type { CatalogBody } from '../../data/bodyCatalog';
import { planets, dwarfPlanets } from '../../data/bodies';
import { surfaceMaps } from '../../data/surfaces';
import { setColorTexture } from './useColorTexture';

const bodyTexture = (id: string) => {
  if (id === 'earth') return surfaceMaps.earth;
  if (id === 'moon') return surfaceMaps.moon;
  return planets.find((planet) => planet.id === id)?.textureUrl ??
    dwarfPlanets.find((planet) => planet.id === id)?.textureUrl ??
    planets.flatMap((planet) => planet.moons ?? []).find((moon) => moon.id === id)?.textureUrl;
};

const WorldMaterial = ({ color, url }: { color: string; url?: string }) => {
  const [texture, setTexture] = useState<{ url: string; value: Texture } | null>(null);
  useEffect(() => {
    if (!url) return;
    let active = true;
    const image = new TextureLoader().load(url, (loaded) => {
      if (!active) {
        loaded.dispose();
        return;
      }
      setColorTexture(loaded);
      setTexture({ url, value: loaded });
    }, undefined, () => {
      if (active) setTexture(null);
    });

    return () => {
      active = false;
      image.dispose();
    };
  }, [url]);

  const map = texture && texture.url === url ? texture.value : null;
  return <meshStandardMaterial key={map ? 'textured' : 'solid'} color={map ? '#ffffff' : color} map={map} roughness={0.92} />;
};

const Worlds = ({ bodies }: { bodies: CatalogBody[] }) => {
  const { width, height } = useThree((state) => state.size);
  const maxRadius = Math.max(...bodies.map((body) => body.physicalProperties?.meanRadius?.value ?? 0));
  const zoom = Math.max(1, Math.min(height / 2.45, width / (bodies.length * 2.4)));
  const column = width / bodies.length / zoom;

  return (
    <>
      <OrthographicCamera makeDefault position={[0, 0, 7]} zoom={zoom} near={0.01} far={20} />
      <ambientLight intensity={0.65} />
      <directionalLight color="#fff4e0" position={[-3, 5, 6]} intensity={3.1} />
      {bodies.map((body, index) => {
        const radius = (body.physicalProperties?.meanRadius?.value ?? 0) / maxRadius;
        return (
          <mesh key={body.id} position={[(index - (bodies.length - 1) / 2) * column, 0, 0]} rotation={[0.14, 0.3, 0]} scale={radius}>
            <sphereGeometry args={[1, 64, 32]} />
            {body.kind === 'star' ? <meshBasicMaterial color={body.color} /> : <WorldMaterial color={body.color} url={bodyTexture(body.id)} />}
          </mesh>
        );
      })}
    </>
  );
};

export const ComparisonWorlds = ({ bodies }: { bodies: CatalogBody[] }) => (
  <Canvas orthographic dpr={[1, 1.5]} frameloop="demand">
    <Worlds bodies={bodies} />
  </Canvas>
);
