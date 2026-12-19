import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import { useBGM } from '@/hooks/useBGM';
import { useSFX } from '@/hooks/useSFX';
import { useAnimationPhase } from '@/hooks/useAnimationPhase';
import { useAnimationStore } from '@/stores/animationStore';

vi.mock('@/lib/audioManager', () => ({ audioManager: { isReady: () => true } }));
const voices: { onend: (id: number) => void; onstop: (id: number) => void }[] = [];
vi.mock('howler', () => ({
  Howl: class {
    private id = 0;
    constructor(options: (typeof voices)[number]) {
      voices.push(options);
    }
    play() {
      return ++this.id;
    }
    volume() {
      return 1;
    }
    rate() {
      return 1;
    }
    fade() {}
    pause() {}
    stop() {}
    unload() {}
  },
}));

afterEach(() => {
  cleanup();
  voices.length = 0;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  useAnimationStore.getState().reset();
});

it('samples a restored scroll position before handling later direction changes', () => {
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(2000);
  vi.stubGlobal('innerHeight', 1000);
  vi.stubGlobal('scrollY', 500);
  const { result } = renderHook(useScrollProgress);
  expect(result.current).toMatchObject({
    progress: 0.5,
    phase: 2,
    direction: 'down',
    velocity: 500,
  });
  vi.stubGlobal('scrollY', 250);
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
  expect(result.current).toMatchObject({
    progress: 0.25,
    phase: 1,
    direction: 'up',
    velocity: 250,
  });
});

it('uses the current store phase without waiting for another scroll', () => {
  const { result } = renderHook(useAnimationPhase);
  act(() => {
    useAnimationStore.getState().setStateImmediate('SUMMIT');
  });
  expect(result.current.animationState).toBe('SUMMIT');
});

it('handles unavailable WebGL without a second probe on rerender', () => {
  const probe = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const { result, rerender } = renderHook(useWebGLSupport);
  expect(result.current).toEqual({ isLoading: false, isSupported: false });
  rerender();
  expect(probe).toHaveBeenCalledTimes(2);
});

it('updates playback status after play, fade-out and stop', () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useBGM());
  act(() => {
    result.current.play();
  });
  expect(result.current.isPlaying).toBe(true);
  act(() => {
    result.current.pause();
    vi.advanceTimersByTime(500);
  });
  expect(result.current.isPlaying).toBe(false);
  act(() => {
    result.current.play();
    result.current.stop();
  });
  expect(result.current.isPlaying).toBe(false);
});

it('tracks the number of active effects on play and stop', () => {
  const { result } = renderHook(() => useSFX());
  act(() => {
    result.current.play('footsteps');
  });
  expect(result.current.activeCount).toBe(1);
  act(() => {
    result.current.stop('footsteps');
  });
  expect(result.current.activeCount).toBe(0);
});

it('handles a delayed stop after a voice is reused and releases it on natural completion', () => {
  const { result } = renderHook(() => useSFX());
  act(() => {
    result.current.play('boulder-impact');
    result.current.stop('boulder-impact');
    result.current.play('boulder-impact');
    voices[0].onstop(1);
  });
  expect(result.current.activeCount).toBe(1);
  act(() => {
    voices[0].onend(2);
  });
  expect(result.current.activeCount).toBe(0);
});
