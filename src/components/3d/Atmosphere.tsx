import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';
import { useMemo, useEffect } from 'react';
import * as THREE from 'three';

const AtmosphereMaterial = shaderMaterial(
  {
    color: new THREE.Color(0.0, 0.0, 0.0),
    coefficient: 0.6,
    power: 4.0,
  },
  // Vertex Shader
  `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform vec3 color;
    uniform float coefficient;
    uniform float power;
    varying vec3 vNormal;
    void main() {
      float intensity = pow(coefficient - dot(vNormal, vec3(0.0, 0.0, 1.0)), power);
      gl_FragColor = vec4(color, 1.0) * intensity;
    }
  `
);

extend({ AtmosphereMaterial });

interface AtmosphereProps {
  radius: number;
  color: string;
}

export const Atmosphere = ({ radius, color }: AtmosphereProps) => {
  // Memoize the color object to avoid creating new instances on every render
  const colorObj = useMemo(() => new THREE.Color(color), [color]);

  // Memoize geometry to prevent recreation on every render
  const geometry = useMemo(() => new THREE.SphereGeometry(radius, 64, 64), [radius]);

  // Dispose geometry when it changes
  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <mesh geometry={geometry}>
      {/* @ts-expect-error - atmosphereMaterial is extended in R3F */}
      <atmosphereMaterial
        color={colorObj}
        coefficient={0.6}
        power={4.0}
        transparent
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
};
