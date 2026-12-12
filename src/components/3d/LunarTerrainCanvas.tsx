import { Suspense, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import { Color, Float32BufferAttribute, MathUtils, PlaneGeometry, Vector3 } from 'three';
import { surfaceMaps } from '../../data/surfaces';
import { terrainDepth, terrainWidth, tycho, type TerrainPoint } from '../../utils/lunarTerrain';
import { useColorTexture } from './useColorTexture';

type ProfilePoint = { point: TerrainPoint; height: number };
type TerrainProps = {
  heights: Float32Array;
  profile: readonly ProfilePoint[];
  sun: Vector3;
  exaggeration: number;
  colored: boolean;
  onPick: (point: TerrainPoint) => void;
};

const SurfaceColor = () => <meshStandardMaterial map={useColorTexture(surfaceMaps.moonClose)} roughness={0.88} />;

const Terrain = ({ heights, profile, sun, exaggeration, colored, onPick }: TerrainProps) => {
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(terrainWidth, terrainDepth, tycho.columns - 1, tycho.rows - 1).rotateX(-Math.PI / 2);
    const positions = plane.attributes.position;
    const uv = plane.attributes.uv;
    const dark = new Color('#384c83');
    const crest = new Color('#f4d18c');
    const temp = new Color();
    const colors = new Float32Array(heights.length * 3);
    const min = Math.min(...heights);
    const max = Math.max(...heights);

    heights.forEach((value, index) => {
      const row = Math.floor(index / tycho.columns);
      const column = index % tycho.columns;
      positions.setY(index, value * exaggeration);
      uv.setXY(index, (tycho.west + column * tycho.spacing + 180) / 360, (tycho.north - row * tycho.spacing + 90) / 180);
      temp.copy(dark).lerp(crest, (value - min) / (max - min)).toArray(colors, index * 3);
    });
    plane.setAttribute('color', new Float32BufferAttribute(colors, 3));
    plane.computeVertexNormals();
    return plane;
  }, [exaggeration, heights]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const line = profile.map(({ point, height }) => new Vector3(
    (point[0] - 0.5) * terrainWidth, height * exaggeration + 0.85, (point[1] - 0.5) * terrainDepth,
  ));

  return (
    <>
      <ambientLight intensity={colored ? 0.6 : 0.22} />
      {sun.y > 0 && <directionalLight position={sun.clone().multiplyScalar(260)} intensity={2.2} castShadow
        shadow-camera-left={-160} shadow-camera-right={160} shadow-camera-top={160} shadow-camera-bottom={-160}
        shadow-camera-far={580} shadow-bias={-0.0007} shadow-mapSize={[1024, 1024]} />}
      <mesh geometry={geometry} castShadow receiveShadow onClick={(event) => {
        if (event.delta > 5) return;
        onPick([
          MathUtils.clamp(event.point.x / terrainWidth + 0.5, 0, 1),
          MathUtils.clamp(event.point.z / terrainDepth + 0.5, 0, 1),
        ]);
      }}>
        {colored ? <meshStandardMaterial vertexColors roughness={0.86} /> : (
          <Suspense fallback={<meshStandardMaterial color="#a2958e" />}><SurfaceColor /></Suspense>
        )}
      </mesh>
      <Line points={line} color="#94f4ec" lineWidth={2} depthTest={false} />
      {[line[0], line[line.length - 1]].map((point, index) => (
        <mesh position={point} key={index}>
          <sphereGeometry args={[1.9, 12, 8]} />
          <meshBasicMaterial color={index === 0 ? '#aef8ff' : '#f6cc89'} depthTest={false} />
        </mesh>
      ))}
    </>
  );
};

export const LunarTerrainCanvas = (props: TerrainProps) => (
  <Canvas aria-hidden frameloop="demand" shadows dpr={[1, 1.4]} camera={{ position: [152, 163, 205], fov: 47, near: 0.1, far: 1200 }}>
    <Terrain {...props} />
    <OrbitControls makeDefault enableDamping={false} minDistance={80} maxDistance={760} maxPolarAngle={Math.PI / 2 - 0.02} />
  </Canvas>
);
