import { Html } from '@react-three/drei';

interface BodyLabelProps {
  name: string;
  position: [number, number, number];
}

export const BodyLabel = ({ name, position }: BodyLabelProps) => (
  <Html position={position} center zIndexRange={[20, 0]}>
    <div className="body-label"><span aria-hidden="true" />{name}</div>
  </Html>
);
