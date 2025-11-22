import { Scene } from './components/3d/Scene';
import { TimeControls } from './components/ui/TimeControls';
import { FocusControls } from './components/ui/FocusControls';
import { InfoPanel } from './components/ui/InfoPanel';
import { TimeProvider } from './hooks/useTime';

function App() {
  return (
    <TimeProvider>
      <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
        <Scene />
        <InfoPanel />
        <TimeControls />
        <FocusControls />
      </div>
    </TimeProvider>
  );
}

export default App;
