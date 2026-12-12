import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import { EffectComposer, Bloom, FXAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { SolarSystem } from './SolarSystem';
import { CameraController } from './CameraController';
import { AdaptiveResolution } from './AdaptiveResolution';
import { TrackingCameraControls } from './TrackingCameraControls';
import { TourController } from './TourController';
import { Background } from './Background';
import { TimeUpdater } from './TimeUpdater';
import { useTime } from '../../hooks/useTime';
import { getOrbitPixelRatio } from '../../utils/orbitQuality';

export const Scene = () => {
  const { orbitQuality } = useTime();
  const [pixelRatio, setPixelRatio] = useState(() => getOrbitPixelRatio(orbitQuality, window.innerWidth, window.innerHeight, window.devicePixelRatio));
  const cameraControlsRef = useRef<TrackingCameraControls>(null);

  return (
    <Canvas
      dpr={pixelRatio}
      gl={{
        logarithmicDepthBuffer: true,
        antialias: false, // Apply antialiasing once in the composer.
        powerPreference: 'high-performance'
      }}
      // Frame the inner system on first load; selecting a body still moves in for a close view.
      camera={{ position: [0, 200, 195], up: [0, 0, 1], fov: 45, near: 0.000001, far: 12000 }}
    >
      <color attach="background" args={['#030711']} />
      <ambientLight intensity={0.105} />
      <Background />
      <AdaptiveResolution quality={orbitQuality} onPixelRatio={setPixelRatio} />
      <TimeUpdater />
      <SolarSystem />
      <CameraController controlsRef={cameraControlsRef} />
      <TourController />
      <CameraControls
        ref={cameraControlsRef}
        impl={TrackingCameraControls}
        maxDistance={4000}
        minDistance={0.000001}
        makeDefault
        dollyToCursor={true}
      />

      <EffectComposer multisampling={0}>
        {[
          // FXAA samples the raw scene buffer before bloom and color grading.
          <FXAA key="fxaa" subpixelQuality={0.24} />,
          ...(orbitQuality === 'efficient' ? [] : [
            <Bloom
              key="bloom"
              intensity={0.36}
              luminanceThreshold={0.72}
              luminanceSmoothing={0.22}
              mipmapBlur
              levels={orbitQuality === 'detail' ? 6 : 5}
            />,
          ]),
          <ToneMapping key="tone-mapping" mode={ToneMappingMode.AGX} />,
          <Vignette key="vignette" offset={0.28} darkness={0.36} />,
        ]}
      </EffectComposer>
    </Canvas>
  );
};
