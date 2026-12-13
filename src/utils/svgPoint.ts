import type { MouseEvent } from 'react';

export const svgPoint = (event: MouseEvent<SVGSVGElement>) => {
  const matrix = event.currentTarget.getScreenCTM();
  return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()) : null;
};
