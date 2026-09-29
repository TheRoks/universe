import { Sun } from './Sun';
import { Planet } from './Planet';
import { DwarfPlanet } from './DwarfPlanet';
import { dwarfPlanets, planets } from '../../data/bodies';
import { AsteroidBelt } from './AsteroidBelt';
import { MissionTrajectory } from './MissionTrajectory';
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
      {dwarfPlanets.map((planet) => (
        <DwarfPlanet key={planet.id} data={planet} />
      ))}
      <MissionTrajectory />
    </group>
  );
};
