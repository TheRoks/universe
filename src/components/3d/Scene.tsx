import { useRef } from 'react';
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

export const Scene = () => {
  const cameraControlsRef = useRef<TrackingCameraControls>(null);

  return (
    <Canvas
      dpr={1}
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
      <AdaptiveResolution />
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
        {/* FXAA samples the raw scene buffer, so run it before bloom and color grading. */}
        <FXAA subpixelQuality={0.24} />
        <Bloom
          intensity={0.36}
          luminanceThreshold={0.72}
          luminanceSmoothing={0.22}
          mipmapBlur
          levels={5}
        />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <Vignette offset={0.28} darkness={0.36} />
      </EffectComposer>
    </Canvas>
  );
};
