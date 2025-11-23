import { useRef, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraControls, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, GodRays, Vignette } from '@react-three/postprocessing';
import { BlendFunction, KernelSize } from 'postprocessing';
import { SolarSystem } from './SolarSystem';
import { CameraController } from './CameraController';
import { Constellations } from './Constellations';
import { TourController } from './TourController';
import { Background } from './Background';
import { TimeUpdater } from './TimeUpdater';
import * as THREE from 'three';

export const Scene = () => {
  const cameraControlsRef = useRef<CameraControls>(null);
  const [sun, setSun] = useState<THREE.Mesh | null>(null);

  // Enable dolly to cursor
  useEffect(() => {
    if (cameraControlsRef.current) {
      cameraControlsRef.current.dollyToCursor = true;
    }
  }, []);

  return (
    <Canvas shadows gl={{ logarithmicDepthBuffer: true }} camera={{ position: [0, 20, 40], fov: 45, near: 0.000001, far: 20000 }}>
      <color attach="background" args={['#000000']} />
      <ambientLight intensity={0.1} />
      <Background />
      <Stars radius={5000} depth={50} count={5000} factor={6} saturation={0} fade speed={1} />
      <Constellations />
      <TimeUpdater />
      <SolarSystem sunRef={setSun} />
      <CameraController controlsRef={cameraControlsRef} />
      <TourController cameraControlsRef={cameraControlsRef} />
      <CameraControls
        ref={cameraControlsRef}
        maxDistance={4000}
        minDistance={0.000001}
        makeDefault
        dollyToCursor={true}
      // onStart={() => setFocusedBody(null)}
      />

      {/* Post-processing effects */}
      <EffectComposer>
        {/* Enhanced Bloom for stars and bright objects */}
        {/* Lower threshold to make planets glow slightly, high intensity for impact */}
        <Bloom
          intensity={1.5}
          luminanceThreshold={0.2} // Lower threshold to catch planets
          luminanceSmoothing={0.9}
          kernelSize={KernelSize.LARGE}
          mipmapBlur
        />

        <Vignette
          offset={0.3} // offset from center
          darkness={0.6} // darkness of the vignette
          eskil={false} // use eskil's vignette technique
          blendFunction={BlendFunction.NORMAL}
        />

        {/* GodRays requires a valid sun mesh. We cast null to any to satisfy strict EffectComposer types. */}
        {sun ? (
          <GodRays
            sun={sun}
            blendFunction={BlendFunction.SCREEN}
            samples={60}
            density={0.96}
            decay={0.92}
            weight={0.4}
            exposure={0.6}
            clampMax={1}
          />
        ) : (null as unknown as React.ReactElement)}
      </EffectComposer>
    </Canvas>
  );
};
