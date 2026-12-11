import { useRef, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraControls, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { SolarSystem } from './SolarSystem';
import { CameraController } from './CameraController';
import { Constellations } from './Constellations';
import { TourController } from './TourController';
import { Background } from './Background';
import { TimeUpdater } from './TimeUpdater';

export const Scene = () => {
  const cameraControlsRef = useRef<CameraControls>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Mobile performance optimizations
  const starCount = isMobile ? 2000 : 5000; // Reduce stars on mobile
  const shadowsEnabled = !isMobile; // Disable shadows on mobile
  const pixelRatio = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);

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
      <ambientLight intensity={0.105} />
      <Background />
      <Stars radius={5000} depth={50} count={starCount} factor={3} saturation={0.14} fade speed={0} />
      <Constellations />
      <TimeUpdater />
      <SolarSystem />
      <CameraController controlsRef={cameraControlsRef} />
      <TourController />
      <CameraControls
        ref={cameraControlsRef}
        maxDistance={4000}
        minDistance={0.000001}
        makeDefault
        dollyToCursor={true}
      />

      <EffectComposer multisampling={isMobile ? 0 : 2}>
        <Bloom
          intensity={0.36}
          luminanceThreshold={0.72}
          luminanceSmoothing={0.22}
          mipmapBlur
        />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <Vignette offset={0.28} darkness={0.36} />
      </EffectComposer>
    </Canvas>
  );
};
