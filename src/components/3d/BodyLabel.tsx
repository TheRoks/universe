import { Html } from '@react-three/drei';
import { useMemo } from 'react';
import type { ComponentProps } from 'react';
import { Vector3 } from 'three';

interface BodyLabelProps {
  name: string;
  radius: number;
}

export const BodyLabel = ({ name, radius }: BodyLabelProps) => {
  const calculatePosition = useMemo<NonNullable<ComponentProps<typeof Html>['calculatePosition']>>(() => {
    const position = new Vector3();
    const up = new Vector3();

    return (object, camera, size) => {
      object.getWorldPosition(position);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      position.addScaledVector(up, radius).project(camera);
      return [(position.x + 1) * size.width / 2, (1 - position.y) * size.height / 2 - 16];
    };
  }, [radius]);

  return (
    <Html calculatePosition={calculatePosition} center pointerEvents="none" zIndexRange={[20, 0]}>
      <div className="body-label"><span aria-hidden="true" />{name}</div>
    </Html>
  );
};
