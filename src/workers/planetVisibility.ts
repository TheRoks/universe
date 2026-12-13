import { getPlanetVisibility, type VisibilityRequest } from '../utils/planetVisibility';

self.onmessage = ({ data }: MessageEvent<VisibilityRequest>) => {
  self.postMessage(getPlanetVisibility(data));
};
