import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { Body } from 'astronomy-engine';
import { getPlanetPosition, getOrbitalPeriod } from '../../utils/astronomy';
import * as THREE from 'three';

export const Orbit = ({ body, color = '#6699cc', highlighted = false, hasFocus = false }: { body: Body; color?: string; highlighted?: boolean; hasFocus?: boolean }) => {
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
      points={points}
      color={color}
      lineWidth={highlighted ? 1.7 : 1.15}
      transparent
      depthWrite={false}
      opacity={hasFocus ? (highlighted ? 0.26 : 0.12) : 0.42}
    />
  );
};
