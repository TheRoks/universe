import { useTexture } from '@react-three/drei';
import { SRGBColorSpace } from 'three';
import type { Texture } from 'three';

// Albedo and backdrop images are sRGB. Masks and height maps use raw values.
export const setColorTexture = (texture: Texture) => {
  if (texture.colorSpace === SRGBColorSpace) return;
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
};

export const useColorTexture = (url: string) => useTexture(url, setColorTexture);
