import { useColorTexture } from './useColorTexture';

export const CloseSurfaceMap = ({ url }: { url: string }) => {
  const map = useColorTexture(url);
  return <primitive object={map} attach="map" />;
};
