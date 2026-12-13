import { terrainExtrema, type TerrainGrid, type TerrainPoint } from './terrainGrid';

const corners = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;

export const terrainContours = (grid: TerrainGrid, heights: Float32Array, interval: number) => {
  const { columns, rows } = grid;
  const { min, max } = terrainExtrema(heights);
  const contours = [];
  for (let level = Math.ceil(min / interval) * interval; level < max; level += interval) {
    const segments: [TerrainPoint, TerrainPoint][] = [];
    for (let row = 0; row < rows - 1; row++) {
      for (let column = 0; column < columns - 1; column++) {
        const index = row * columns + column;
        const values = [heights[index], heights[index + 1], heights[index + columns + 1], heights[index + columns]];
        if (values.every((value) => value < level) || values.every((value) => value >= level)) continue;
        const crossings: TerrainPoint[] = [];
        for (let edge = 0; edge < 4; edge++) {
          const next = (edge + 1) % 4;
          if ((values[edge] >= level) === (values[next] >= level)) continue;
          const fraction = (level - values[edge]) / (values[next] - values[edge]);
          const [x0, y0] = corners[edge];
          const [x1, y1] = corners[next];
          crossings.push([(column + x0 + (x1 - x0) * fraction) / (columns - 1), (row + y0 + (y1 - y0) * fraction) / (rows - 1)]);
        }
        if (crossings.length === 2) segments.push([crossings[0], crossings[1]]);
        else if (crossings.length === 4) {
          const highCenter = values.reduce((sum, value) => sum + value, 0) / 4 >= level;
          if (highCenter === (values[0] >= level)) segments.push([crossings[0], crossings[1]], [crossings[2], crossings[3]]);
          else segments.push([crossings[0], crossings[3]], [crossings[1], crossings[2]]);
        }
      }
    }
    if (segments.length) contours.push({ level, segments });
  }
  return contours;
};
