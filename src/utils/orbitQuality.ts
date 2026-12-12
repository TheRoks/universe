export const orbitQualityOptions = {
  automatic: {
    label: 'Automatic',
    description: 'Adjusts resolution when frames slow down.',
    pixelBudget: { compact: 1_000_000, wide: 3_000_000 },
    maxDpr: { compact: 1.5, wide: 1.75 },
  },
  detail: {
    label: 'High detail',
    description: 'Sharper close-ups and a fuller solar glow.',
    pixelBudget: { compact: 2_000_000, wide: 5_000_000 },
    maxDpr: { compact: 1.8, wide: 2.25 },
  },
  efficient: {
    label: 'Lower GPU use',
    description: 'Draws fewer pixels and skips the bloom pass.',
    pixelBudget: { compact: 550_000, wide: 1_200_000 },
    maxDpr: { compact: 0.8, wide: 0.9 },
  },
} as const;

export type OrbitQuality = keyof typeof orbitQualityOptions;

const preferenceKey = 'orbital-orbit-quality';

export const readOrbitQuality = (): OrbitQuality => {
  try {
    const saved = window.localStorage.getItem(preferenceKey);
    if (saved === 'detail' || saved === 'efficient') return saved;
  } catch {
    // The preference still works for the open page if storage is unavailable.
  }
  return 'automatic';
};

export const saveOrbitQuality = (value: OrbitQuality) => {
  try {
    window.localStorage.setItem(preferenceKey, value);
  } catch {
    // Continue using the selected setting in memory.
  }
};

export const getOrbitPixelRatio = (quality: OrbitQuality, width: number, height: number, devicePixelRatio: number) => {
  const size = width < 768 ? 'compact' : 'wide';
  const { maxDpr, pixelBudget } = orbitQualityOptions[quality];
  const minimum = quality === 'efficient' ? 0.5 : 0.75;
  return Math.max(minimum, Math.min(devicePixelRatio, maxDpr[size], Math.sqrt(pixelBudget[size] / (width * height))));
};
