'use client';

import { useState, useSyncExternalStore } from 'react';

type WebGLContext = WebGLRenderingContext | WebGL2RenderingContext;

function checkWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl: WebGLContext | null = canvas.getContext('webgl2') || canvas.getContext('webgl');

    if (!gl) {
      return false;
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) as string;
      if (renderer.includes('SwiftShader') || renderer.includes('Software')) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

// Probe once after mount; server rendering never accesses the document.
function createSupportProbe() {
  let supported: boolean | null = null;
  return {
    getSnapshot: () => supported,
    subscribe(notify: () => void) {
      supported ??= checkWebGL();
      notify();
      return () => {};
    },
  };
}

export function useWebGLSupport() {
  const [probe] = useState(createSupportProbe);
  const isSupported = useSyncExternalStore(probe.subscribe, probe.getSnapshot, () => null);
  return { isSupported, isLoading: isSupported === null };
}
