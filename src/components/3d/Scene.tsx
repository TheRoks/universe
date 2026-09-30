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
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Enable dolly to cursor
  useEffect(() => {
    if (cameraControlsRef.current) {
      cameraControlsRef.current.dollyToCursor = true;
    }
  }, []);

  // Mobile performance optimizations
  const starCount = isMobile ? 2000 : 5000; // Reduce stars on mobile
  const shadowsEnabled = !isMobile; // Disable shadows on mobile
  const pixelRatio = isMobile ? Math.min(window.devicePixelRatio, 1.5) : window.devicePixelRatio; // Cap pixel ratio on mobile

  return (
    <Canvas
      shadows={shadowsEnabled}
      dpr={pixelRatio}
      gl={{
        logarithmicDepthBuffer: true,
        antialias: !isMobile, // Disable antialiasing on mobile
        powerPreference: 'high-performance'
      }}
      // Frame the inner system on first load; selecting a body still moves in for a close view.
      camera={{ position: [0, 200, 195], fov: 45, near: 0.000001, far: 20000 }}
    >
      <color attach="background" args={['#030711']} />
      <ambientLight intensity={0.16} />
      <Background />
      <Stars radius={5000} depth={50} count={starCount} factor={5} saturation={0.12} fade speed={0.7} />
      <Constellations />
      <TimeUpdater />
      <SolarSystem sunRef={setSun} />
      <CameraController controlsRef={cameraControlsRef} />
      <TourController />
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
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.25}
          luminanceSmoothing={0.9}
          kernelSize={KernelSize.LARGE}
          mipmapBlur
        />

        <Vignette
          offset={0.28}
          darkness={0.42}
          eskil={false}
          blendFunction={BlendFunction.NORMAL}
        />

        {/* GodRays */}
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
