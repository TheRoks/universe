import { Canvas } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import type { ParallaxStar } from '../../data/starParallax';
import { stellarPosition, type StellarView } from '../../utils/starDepth';

const paths = [[0, 1, 2, 3, 0], [3, 4, 5, 6]];
const earth = new Vector3(0, 0, 100);

export const StellarCanvas = ({ stars, view, selected, onSelect }: {
  stars: readonly ParallaxStar[];
  view: StellarView;
  selected: string;
  onSelect: (id: string) => void;
}) => {
  const nearby = view === 'nearby';
  const position: [number, number, number] = view === 'pattern' ? [0, 0, 100] : nearby ? [21, 17, 26] : [131, 77, 123];
  const positions = stars.map((star) => stellarPosition(star, view));
  const size = nearby ? 0.21 : 0.78;
  return (
    <Canvas key={view} frameloop="demand" dpr={[1, 1.5]} camera={{ position, fov: 43, near: 0.01, far: 550 }}>
      {!nearby && paths.map((path, index) =>
        <Line key={index} points={path.map((point) => positions[point])} color="#699bc0" lineWidth={1} transparent opacity={0.65} />,
      )}
      {view === 'depth' && <Line points={[earth, positions[stars.findIndex(({ id }) => id === selected)] ?? positions[0]]} color="#efc787" lineWidth={1} dashed dashSize={1.6} gapSize={1.6} />}
      {view !== 'pattern' && (
        <group position={nearby ? [0, 0, 0] : earth}>
          <mesh>
            <sphereGeometry args={[size * 1.2, 16, 8]} />
            <meshBasicMaterial color="#f0c974" />
          </mesh>
          <Html center position={[0, -size * 3, 0]}><span className="stellar-label">{nearby ? 'Sun' : 'Observer'}</span></Html>
        </group>
      )}
      {stars.map((star, index) => {
        const active = star.id === selected;
        const showName = !nearby || active || !star.name.startsWith('Gaia ');
        return (
          <group key={star.id} position={positions[index]}>
            <mesh onClick={(event) => {
              if (event.delta <= 5) { event.stopPropagation(); onSelect(star.id); }
            }}>
              <sphereGeometry args={[size * (active ? 1.65 : 1), 16, 8]} />
              <meshBasicMaterial color={star.color} />
            </mesh>
            {showName && <Html center position={[0, size * 2.8, 0]}><span className={'stellar-label' + (active ? ' stellar-label-active' : '')}>{star.name}</span></Html>}
          </group>
        );
      })}
      <OrbitControls enabled={view !== 'pattern'} enablePan={view !== 'pattern'} minDistance={nearby ? 3 : 20} maxDistance={nearby ? 110 : 400} />
    </Canvas>
  );
};
