import { Sun } from './Sun';
import { Planet } from './Planet';
import { DwarfPlanet } from './DwarfPlanet';
import { dwarfPlanets, planets } from '../../data/bodies';
import { AsteroidBelt } from './AsteroidBelt';
import { MissionTrajectory } from './MissionTrajectory';
export const SolarSystem = () => {
  return (
    <group>
      <Sun />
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
