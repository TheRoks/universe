import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import type { Group, Vector3 as ThreeVector3 } from 'three';
import { Vector3 } from 'three';
import { missions } from '../../data/missions';
import { smallBodies } from '../../data/smallBodies';
import type { TrajectorySample } from '../../utils/trajectory';
import { getTrajectoryState } from '../../utils/trajectory';
import { useTime } from '../../hooks/useTime';
import { AU_SCALE } from '../../utils/astronomy';

interface TrajectoryPathData {
  id: string;
  name: string;
  color: string;
  markerSize: number;
  samples: readonly TrajectorySample[];
}

const trajectoryPaths: TrajectoryPathData[] = [
  ...missions.map((mission) => ({
    id: mission.id,
    name: mission.name,
    color: mission.id === 'perseverance' ? '#ff8866' : '#79d4ff',
    markerSize: mission.markerSize,
    samples: mission.samples
  })),
  ...smallBodies.filter((body) => body.kind === 'comet' && body.samples).map((body) => ({
    id: body.id,
    name: body.name,
    color: '#e0d79b',
    markerSize: 0.14,
    samples: body.samples!
  }))
];

export const MissionTrajectory = () => {
  const { showMissionTrajectories } = useTime();
  if (!showMissionTrajectories) return null;

  return <group>{trajectoryPaths.map((path) => <TrajectoryPath key={path.id} path={path} />)}</group>;
};

const TrajectoryPath = ({ path }: { path: TrajectoryPathData }) => {
  const { timeRef, setFocusedBody, showLabels, focusedBody } = useTime();
  const groupRef = useRef<Group>(null);
  const points = useMemo<ThreeVector3[]>(() => path.samples.map((sample) =>
    new Vector3(sample.positionAu[0] * AU_SCALE, sample.positionAu[1] * AU_SCALE, sample.positionAu[2] * AU_SCALE)
  ), [path.samples]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const state = getTrajectoryState(path.samples, timeRef.current);
    if (!state) {
      group.visible = false;
      return;
    }
    group.visible = true;
    group.position.set(
      state.positionAu[0] * AU_SCALE,
      state.positionAu[1] * AU_SCALE,
      state.positionAu[2] * AU_SCALE
    );
  }, -2);

  return (
    <>
      <Line points={points} color={path.color} lineWidth={1} transparent opacity={focusedBody && focusedBody !== path.id ? 0.1 : 0.55} />
      <group ref={groupRef} visible={false} onClick={(event) => {
        event.stopPropagation();
        setFocusedBody(path.id);
      }}>
        <mesh>
          <sphereGeometry args={[path.markerSize, 10, 10]} />
          <meshBasicMaterial color={path.color} />
        </mesh>
        {showLabels && (!focusedBody || focusedBody === path.id) && (
          <Html distanceFactor={100}>
            <div style={{ whiteSpace: 'nowrap', color: 'white', background: 'rgba(0,0,0,0.65)', padding: '2px 5px', borderRadius: '4px', fontSize: '12px' }}>
              {path.name}
            </div>
          </Html>
        )}
      </group>
    </>
  );
};
