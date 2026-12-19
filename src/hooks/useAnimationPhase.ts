'use client';

import { useEffect, useMemo } from 'react';

import {
  getPhaseConfig,
  getPhaseEasing,
  getPhaseKey,
  type PhaseConfig,
  type PhaseKey,
} from '@/lib/animationConfig';
import { syncPhaseToStore } from '@/lib/animationStateMachine';
import { useAnimationStore, type AnimationState } from '@/stores/animationStore';

import { useScrollProgress, type AnimationPhase, type ScrollDirection } from './useScrollProgress';

export interface AnimationPhaseState {
  phase: AnimationPhase;
  phaseKey: PhaseKey;
  phaseConfig: PhaseConfig;
  phaseProgress: number;
  easedProgress: number;
  globalProgress: number;
  direction: ScrollDirection;
  velocity: number;
  isScrolling: boolean;
  animationState: AnimationState;
}

export function useAnimationPhase(): AnimationPhaseState {
  const { progress, phase, phaseProgress, direction, velocity } = useScrollProgress();

  const animationState = useAnimationStore((store) => store.state);

  const computed = useMemo(() => {
    const phaseKey = getPhaseKey(phase);
    const phaseConfig = getPhaseConfig(phase);
    const easing = getPhaseEasing(phase);
    const easedProgress = easing(phaseProgress);
    const isScrolling = direction !== 'idle';

    return {
      phaseKey,
      phaseConfig,
      easedProgress,
      isScrolling,
    };
  }, [phase, phaseProgress, direction]);

  useEffect(() => {
    syncPhaseToStore(
      phase,
      computed.phaseKey,
      phaseProgress,
      computed.easedProgress,
      progress,
      direction,
      velocity,
      computed.isScrolling
    );
  }, [phase, phaseProgress, progress, direction, velocity, computed]);

  return {
    phase,
    phaseKey: computed.phaseKey,
    phaseConfig: computed.phaseConfig,
    phaseProgress,
    easedProgress: computed.easedProgress,
    globalProgress: progress,
    direction,
    velocity,
    isScrolling: computed.isScrolling,
    animationState,
  };
}
