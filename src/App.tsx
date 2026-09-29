import { Scene } from './components/3d/Scene';
import { TimeControls } from './components/ui/TimeControls';
import { FocusControls } from './components/ui/FocusControls';
import { InfoPanel } from './components/ui/InfoPanel';
import { TimeProvider } from './hooks/useTime';
import { SceneUrlSync } from './components/ui/SceneUrlSync';
import { ObserverSky } from './components/3d/ObserverSky';
import { useTime } from './hooks/useTime';

const SolarSystemExperience = () => {
  const { viewMode } = useTime();
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      {viewMode === 'observer-sky' ? <ObserverSky /> : <Scene />}
      <InfoPanel />
      <TimeControls />
      <FocusControls />
    </div>
  );
};

function App() {
  return (
    <TimeProvider>
      <SceneUrlSync />
      <SolarSystemExperience />
    </TimeProvider>
  );
}

export default App;
