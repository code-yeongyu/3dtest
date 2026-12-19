import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { DustParticles } from '@/components/three/Effects/Particles/DustParticles';
import { EnergyBurst } from '@/components/three/Effects/Particles/EnergyBurst';
import { GoldenSparkles } from '@/components/three/Effects/Particles/GoldenSparkles';

vi.mock('@react-three/fiber', () => ({ useFrame: vi.fn() }));

// Exercise the mount boundary only: no renderer, GPU, audio or assets are needed.
it.each([
  ['dust', () => DustParticles({ boulderRef: { current: null } })],
  ['energy', EnergyBurst],
  ['sparkles', GoldenSparkles],
] as const)('can toggle reduced motion for %s without changing hook order', (_, renderBoundary) => {
  const preference = renderHook(useReducedMotion);
  const boundary = renderHook(renderBoundary);
  try {
    expect(boundary.result.current).not.toBeNull();
    act(() => preference.result.current.enableReducedMotion());
    expect(boundary.result.current).toBeNull();
    act(() => preference.result.current.disableReducedMotion());
    expect(boundary.result.current).not.toBeNull();
  } finally {
    boundary.unmount();
    act(() => preference.result.current.resetToSystem());
    preference.unmount();
  }
});
