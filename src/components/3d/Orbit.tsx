import { useMemo, useRef } from 'react';
import type { ComponentRef, RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { Body } from 'astronomy-engine';
import { getPlanetPosition, getOrbitalPeriod } from '../../utils/astronomy';
import * as THREE from 'three';

interface OrbitProps {
  body: Body;
  color: string;
  highlighted: boolean;
  hasFocus: boolean;
  anchor: RefObject<THREE.Group | null>;
  framingRadius: number;
}

export const Orbit = ({ body, color, highlighted, hasFocus, anchor, framingRadius }: OrbitProps) => {
  const line = useRef<ComponentRef<typeof Line>>(null);
  const baseOpacity = hasFocus ? (highlighted ? 0.26 : 0.022) : 0.42;

  useFrame(({ camera }) => {
    if (!line.current || !anchor.current) return;
    const distance = camera.position.distanceTo(anchor.current.position);
    const fade = highlighted ? THREE.MathUtils.smoothstep(distance / framingRadius, 6, 24) : 1;
    line.current.visible = fade > 0.001;
    line.current.material.opacity = baseOpacity * fade;
  });

  const points = useMemo(() => {
    const period = getOrbitalPeriod(body);

    const pts = [];

    // Use fixed date for orbit path to be stable (orbits change slowly)
    const now = new Date();
    const baseTime = now.getTime();

    // Reuse a single Date object instead of creating 101 new ones
    const time = new Date();

    for (let i = 0; i <= 100; i++) {
      const offset = (i / 100) * period * 24 * 60 * 60 * 1000;
      time.setTime(baseTime + offset);
      const pos = getPlanetPosition(body, time);
      pts.push(new THREE.Vector3(...pos));
    }

    // Close the loop
    pts.push(pts[0]);
    return pts;
  }, [body]);

  return (
    <Line
      ref={line}
      points={points}
      color={color}
      lineWidth={highlighted ? 1.5 : 1.15}
      transparent
      depthWrite={false}
      opacity={baseOpacity}
    />
  );
};
