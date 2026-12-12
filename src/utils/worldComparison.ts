import type { CatalogBody } from '../data/bodyCatalog';

export type ComparisonMetric = 'diameter' | 'gravity' | 'day';

const solarDayHours: Partial<Record<string, number>> = {
  mercury: 4222.6,
  venus: 2802,
  earth: 24,
  moon: 708.7,
  mars: 24.7,
  jupiter: 9.9,
  saturn: 10.7,
  uranus: 17.2,
  neptune: 16.1,
  pluto: 153.3,
};

export const getWorldComparison = (body: CatalogBody, metric: ComparisonMetric) => {
  const { meanRadius, mass } = body.physicalProperties ?? {};
  if (metric === 'day') return solarDayHours[body.id];
  if (!meanRadius) return undefined;
  if (metric === 'diameter') return 2 * meanRadius.value;
  return mass ? 6.67430e-11 * mass.value / (1000 * meanRadius.value) ** 2 : undefined;
};
