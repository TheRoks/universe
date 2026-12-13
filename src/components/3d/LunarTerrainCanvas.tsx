import { surfaceMaps } from '../../data/surfaces';
import { tycho } from '../../utils/lunarTerrain';
import { TerrainCanvas, type TerrainCanvasProps } from './TerrainCanvas';

type LunarCanvasProps = Pick<TerrainCanvasProps, 'heights' | 'profile' | 'profileIndex' | 'sun' | 'exaggeration' | 'onPick'> & { colored: boolean };
const palette = ['#384c83', '#f4d18c'] as const;

export const LunarTerrainCanvas = ({ colored, ...props }: LunarCanvasProps) => (
  <TerrainCanvas {...props} grid={tycho} sceneScale={1} palette={palette} surfaceMap={colored ? undefined : surfaceMaps.moonClose} />
);
