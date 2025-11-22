import { useRef, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraControls, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, GodRays } from '@react-three/postprocessing';
import { BlendFunction, KernelSize } from 'postprocessing';
import { SolarSystem } from './SolarSystem';
import { CameraController } from './CameraController';
import { Constellations } from './Constellations';
import { TourController } from './TourController';
import { Background } from './Background';
import { useTime } from '../../hooks/useTime';
import * as THREE from 'three';

export const Scene = () => {
  const cameraControlsRef = useRef<CameraControls>(null);
  const [sun, setSun] = useState<THREE.Mesh | null>(null);
  const { setFocusedBody } = useTime();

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
      <SolarSystem sunRef={setSun} />
      <CameraController controlsRef={cameraControlsRef} />
      <TourController />
      <CameraControls
        ref={cameraControlsRef}
        maxDistance={4000}
        minDistance={0.000001}
        makeDefault
        onStart={() => setFocusedBody(null)}
      />

      {/* Post-processing effects */}
      <EffectComposer>
        {/* Enhanced Bloom for stars and bright objects */}
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.7}
          luminanceSmoothing={0.7}
          kernelSize={KernelSize.LARGE}
          mipmapBlur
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
