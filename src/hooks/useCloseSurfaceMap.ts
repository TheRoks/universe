import { useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { Vector3 } from 'three';

export const useCloseSurfaceMap = (mesh: RefObject<Mesh | null>, enabled: boolean, radius: number) => {
  const close = useRef(false);
  const center = useRef(new Vector3());
  const [detail, setDetail] = useState(false);

  useFrame(({ camera }) => {
    if (!mesh.current || (!enabled && !close.current)) return;
    mesh.current.getWorldPosition(center.current);
    const distance = camera.position.distanceTo(center.current);
    const next = enabled && distance < radius * (close.current ? 10 : 7);
    if (next !== close.current) {
      close.current = next;
      setDetail(next);
    }
  });

  return enabled && detail;
};

