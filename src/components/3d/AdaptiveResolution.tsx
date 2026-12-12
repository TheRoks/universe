import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';

const scales = [1, 0.85, 0.72];

export const AdaptiveResolution = () => {
  const { width, height } = useThree((state) => state.size);
  const setDpr = useThree((state) => state.setDpr);
  const budget = useRef({ cap: 1, tier: 0, elapsed: -2, samples: 0, slowSamples: 0, total: 0, fastWindows: 0 });

  useEffect(() => {
    if (width <= 0 || height <= 0) return;
    const mobile = width < 768;
    const pixels = mobile ? 1_000_000 : 3_000_000;
    const cap = Math.max(0.75, Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75, Math.sqrt(pixels / (width * height))));
    budget.current = { cap, tier: 0, elapsed: -2, samples: 0, slowSamples: 0, total: 0, fastWindows: 0 };
    setDpr(cap);
  }, [width, height, setDpr]);

  useFrame((_state, delta) => {
    if (document.hidden || delta <= 0 || delta > 0.5) return;
    const state = budget.current;
    state.elapsed += delta;
    if (state.elapsed < 0) return;
    state.total += delta;
    state.samples += 1;
    if (delta > 0.031) state.slowSamples += 1;
    if (state.total < 1.25) return;

    const average = state.total / state.samples;
    const slowRatio = state.slowSamples / state.samples;
    state.total = 0;
    state.samples = 0;
    state.slowSamples = 0;
    state.fastWindows = average < 0.0178 && slowRatio < 0.035 ? state.fastWindows + 1 : 0;
    const previousTier = state.tier;
    if (average > 0.023 || slowRatio > 0.16) state.tier = Math.min(state.tier + 1, scales.length - 1);
    if (state.fastWindows >= 4) state.tier = Math.max(0, state.tier - 1);
    if (state.tier === previousTier) return;

    state.fastWindows = 0;
    state.elapsed = -1.5;
    setDpr(state.cap * scales[state.tier]);
  });

  return null;
};
