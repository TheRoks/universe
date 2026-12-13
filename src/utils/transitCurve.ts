import transit from '../data/wasp18Transit.json' with { type: 'json' };

export const transitPoints = transit.points.map(([hours, flux, error, count]) => ({ hours, flux, error, count }));
export const transitPeriod = transit.periodDays;
export const transitMidpointBtjd = transit.midpointBtjd;
export const transitWindow = 3.2;

interface TransitFit {
  center: number;
  halfWidth: number;
  ingress: number;
  depth: number;
}

const transitShape = (hours: number, { center, halfWidth, ingress }: Omit<TransitFit, 'depth'>) =>
  Math.max(0, Math.min(1, (halfWidth - Math.abs(hours - center)) / ingress));

const fitTransit = () => {
  let best: TransitFit = { center: 0, halfWidth: 1.1, ingress: 0.2, depth: 0.01 };
  let lowestError = Infinity;
  const samples = transitPoints.map((point) => ({ ...point, weight: 1 / point.error ** 2 }));
  // Fit a symmetric trapezoid to the measured bins, weighted by the displayed errors.
  for (let centerStep = -12; centerStep <= 12; centerStep++) {
    for (let widthStep = 45; widthStep <= 72; widthStep++) {
      for (let ingressStep = 5; ingressStep <= 20; ingressStep++) {
        const candidate = { center: centerStep / 100, halfWidth: widthStep / 60, ingress: ingressStep / 60 };
        let numerator = 0;
        let denominator = 0;
        let baselineError = 0;
        for (const { hours, flux, weight } of samples) {
          const shape = transitShape(hours, candidate);
          const loss = 1 - flux;
          numerator += weight * loss * shape;
          denominator += weight * shape ** 2;
          baselineError += weight * loss ** 2;
        }
        const depth = Math.max(0, numerator / denominator);
        const error = baselineError - 2 * depth * numerator + depth ** 2 * denominator;
        if (error < lowestError) {
          best = { ...candidate, depth };
          lowestError = error;
        }
      }
    }
  }
  return best;
};

export const transitFit = fitTransit();
export const fittedTransitFlux = (hours: number) => 1 - transitFit.depth * transitShape(hours, transitFit);
