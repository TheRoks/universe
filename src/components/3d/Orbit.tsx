import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { Body } from 'astronomy-engine';
import { getPlanetPosition, getOrbitalPeriod } from '../../utils/astronomy';
import * as THREE from 'three';

export const Orbit = ({ body, color = '#6699cc' }: { body: Body; color?: string }) => {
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
      lineWidth={1}         // Thinner for subtlety
      transparent
      opacity={0.35}        // More subtle opacity
      depthTest={false}     // Ensure visibility against background
      renderOrder={1}       // Render after background
    />
  );
};
