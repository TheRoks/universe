import { BackSide } from 'three';
import { useTexture } from '@react-three/drei';

export const Background = () => {
  const texture = useTexture('/textures/milky_way.jpg');

  return (
    <mesh>
      <sphereGeometry args={[5000, 64, 64]} />
      <meshBasicMaterial map={texture} side={BackSide} color="#626e91" />
    </mesh>
  );
};
