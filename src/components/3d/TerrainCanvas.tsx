import { Suspense, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import { Color, Float32BufferAttribute, MathUtils, PlaneGeometry, Vector3 } from 'three';
import { terrainDimensions, terrainExtrema, type TerrainGrid, type TerrainPoint } from '../../utils/terrainGrid';
import { useColorTexture } from './useColorTexture';

export interface TerrainCanvasProps {
  grid: TerrainGrid;
  heights: Float32Array;
  profile: readonly { point: TerrainPoint; height: number }[];
  profileIndex: number;
  sun: Vector3;
  exaggeration: number;
  palette: readonly [string, string, string?];
  sceneScale: number;
  surfaceMap?: string;
  summit?: { point: TerrainPoint; height: number };
  onPick: (point: TerrainPoint) => void;
}

const SurfaceColor = ({ source }: { source: string }) => <meshStandardMaterial map={useColorTexture(source)} roughness={0.88} />;

const Terrain = ({ grid, heights, profile, profileIndex, sun, exaggeration, palette, sceneScale, surfaceMap, summit, onPick }: TerrainCanvasProps) => {
  const { width, depth } = terrainDimensions(grid);
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(width, depth, grid.columns - 1, grid.rows - 1).rotateX(-Math.PI / 2);
    const positions = plane.attributes.position;
    const uv = plane.attributes.uv;
    const low = new Color(palette[0]);
    const high = new Color(palette[1]);
    const middle = palette[2] ? new Color(palette[2]) : null;
    const temp = new Color();
    const colors = new Float32Array(heights.length * 3);
    const { min, max } = terrainExtrema(heights);
    const range = max - min || 1;

    heights.forEach((value, index) => {
      const row = Math.floor(index / grid.columns);
      const column = index % grid.columns;
      positions.setY(index, value * exaggeration);
      uv.setXY(index, (grid.west + column * grid.spacing + 180) / 360, (grid.north - row * grid.spacing + 90) / 180);
      const ratio = (value - min) / range;
      if (middle) {
        if (ratio < 0.5) temp.copy(low).lerp(middle, ratio * 2);
        else temp.copy(middle).lerp(high, ratio * 2 - 1);
      } else {
        temp.copy(low).lerp(high, ratio);
      }
      temp.toArray(colors, index * 3);
    });
    plane.setAttribute('color', new Float32BufferAttribute(colors, 3));
    plane.computeVertexNormals();
    return plane;
  }, [depth, exaggeration, grid, heights, palette, width]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const terrainPosition = ({ point, height }: { point: TerrainPoint; height: number }) => new Vector3(
    (point[0] - 0.5) * width, height * exaggeration + 0.85 * sceneScale, (point[1] - 0.5) * depth,
  );
  const line = profile.map(terrainPosition);

  return (
    <>
      <ambientLight intensity={surfaceMap ? 0.22 : 0.6} />
      {sun.y > 0 && <directionalLight position={sun.clone().multiplyScalar(260 * sceneScale)} intensity={2.2} castShadow
        shadow-camera-left={-160 * sceneScale} shadow-camera-right={160 * sceneScale} shadow-camera-top={160 * sceneScale} shadow-camera-bottom={-160 * sceneScale}
        shadow-camera-far={580 * sceneScale} shadow-bias={-0.0007} shadow-mapSize={[1024, 1024]} />}
      <mesh geometry={geometry} castShadow receiveShadow onClick={(event) => {
        if (event.delta > 5) return;
        onPick([
          MathUtils.clamp(event.point.x / width + 0.5, 0, 1),
          MathUtils.clamp(event.point.z / depth + 0.5, 0, 1),
        ]);
      }}>
        {surfaceMap ? (
          <Suspense fallback={<meshStandardMaterial color="#a2958e" />}><SurfaceColor source={surfaceMap} /></Suspense>
        ) : <meshStandardMaterial vertexColors roughness={0.86} />}
      </mesh>
      <Line points={line} color="#94f4ec" lineWidth={2} depthTest={false} depthWrite={false} renderOrder={2} />
      {[line[0], line[line.length - 1]].map((point, index) => (
        <mesh position={point} key={index} renderOrder={3}>
          <sphereGeometry args={[1.9 * sceneScale, 12, 8]} />
          <meshBasicMaterial color={index === 0 ? '#aef8ff' : '#f6cc89'} depthTest={false} />
        </mesh>
      ))}
      <mesh position={line[profileIndex]} renderOrder={4}>
        <sphereGeometry args={[2.6 * sceneScale, 12, 8]} />
        <meshBasicMaterial color="#ffe29a" depthTest={false} />
      </mesh>
      {summit && <mesh position={terrainPosition(summit)} renderOrder={3}>
        <octahedronGeometry args={[2 * sceneScale]} />
        <meshBasicMaterial color="#fff4cc" depthTest={false} />
      </mesh>}
    </>
  );
};

export const TerrainCanvas = (props: TerrainCanvasProps) => {
  const scale = props.sceneScale;
  const camera = useMemo(() => ({
    position: [152 * scale, 163 * scale, 205 * scale] as [number, number, number],
    fov: 47,
    near: 0.1,
    far: 1200 * scale,
  }), [scale]);
  return (
    <Canvas aria-hidden frameloop="demand" shadows dpr={[1, 1.4]} camera={camera}>
      <Terrain {...props} />
      <OrbitControls makeDefault enableDamping={false} minDistance={80 * scale} maxDistance={760 * scale} maxPolarAngle={Math.PI / 2 - 0.02} />
    </Canvas>
  );
};
