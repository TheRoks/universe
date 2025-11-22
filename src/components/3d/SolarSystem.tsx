import { Sun } from './Sun';
import { Planet } from './Planet';
import { planets } from '../../data/bodies';
import { AsteroidBelt } from './AsteroidBelt';
import * as THREE from 'three';

interface SolarSystemProps {
  sunRef?: React.Ref<THREE.Mesh>;
}

export const SolarSystem = ({ sunRef }: SolarSystemProps) => {
  return (
    <group>
      <Sun meshRef={sunRef} />
      <AsteroidBelt />
      {planets.map((planet) => (
        <Planet key={planet.id} data={planet} />
      ))}
    </group>
  );
};
