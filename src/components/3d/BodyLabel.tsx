import { Html } from '@react-three/drei';

interface BodyLabelProps {
  name: string;
  position: [number, number, number];
}

export const BodyLabel = ({ name, position }: BodyLabelProps) => (
  <Html position={position} center>
    <div style={{
      color: 'white',
      fontSize: '12px',
      lineHeight: 1.2,
      background: 'rgba(0,0,0,0.72)',
      padding: '3px 6px',
      borderRadius: '4px',
      pointerEvents: 'none',
      whiteSpace: 'nowrap'
    }}>
      {name}
    </div>
  </Html>
);
