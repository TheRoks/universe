import { useMemo, useRef, useEffect } from 'react';
import { Line } from '@react-three/drei';
import { Vector3, InstancedMesh, Object3D } from 'three';
import { constellations, type StarCoordinate } from '../../data/constellations';
import { useTime } from '../../hooks/useTime';

const RADIUS = 400; // Distance of stars (should be larger than solar system view)

// Convert RA/Dec to Cartesian coordinates
const getStarPosition = (star: StarCoordinate) => {
  const raRad = (star.ra * Math.PI) / 180;
  const decRad = (star.dec * Math.PI) / 180;

  const x = RADIUS * Math.cos(decRad) * Math.cos(raRad);
  const y = RADIUS * Math.sin(decRad);
  const z = RADIUS * Math.cos(decRad) * Math.sin(raRad);

  return new Vector3(x, y, z);
};

export const Constellations = () => {
  const { showConstellations } = useTime();
  const instancedMeshRef = useRef<InstancedMesh>(null);

  const lines = useMemo(() => {
    return constellations.flatMap(constellation =>
      constellation.lines.map(line => ({
        points: [getStarPosition(line[0]), getStarPosition(line[1])],
        name: constellation.name
      }))
    );
  }, []);

  // Collect all unique star positions
  const starPositions = useMemo(() => {
    const positions = new Set<string>();
    const posArray: Vector3[] = [];

    lines.forEach(line => {
      line.points.forEach(point => {
        const key = `${point.x.toFixed(2)},${point.y.toFixed(2)},${point.z.toFixed(2)}`;
        if (!positions.has(key)) {
          positions.add(key);
          posArray.push(point);
        }
      });
    });

    return posArray;
  }, [lines]);

  // Update instanced mesh positions
  useEffect(() => {
    if (!instancedMeshRef.current) return;

    const dummy = new Object3D();
    starPositions.forEach((position, i) => {
      dummy.position.copy(position);
      dummy.updateMatrix();
      instancedMeshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    instancedMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [starPositions]);

  if (!showConstellations) return null;

  return (
    <group>
      {/* Constellation lines */}
      {lines.map((line, i) => (
        <Line
          key={i}
          points={line.points}
          color="#44aaff"
          lineWidth={1}
          transparent
          opacity={0.5}
        />
      ))}

      {/* Star dots using InstancedMesh (shared geometry/material) */}
      <instancedMesh ref={instancedMeshRef} args={[undefined, undefined, starPositions.length]}>
        <sphereGeometry args={[0.5, 8, 8]} />
        <meshBasicMaterial color="white" />
      </instancedMesh>
    </group>
  );
};
