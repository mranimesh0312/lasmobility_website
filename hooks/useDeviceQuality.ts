"use client";

import { useEffect, useState } from "react";
import type { QualityTier } from "@/stores/experienceStore";

export interface DeviceCapabilities {
  /** null until probed on the client. */
  webgl: boolean | null;
  tier: QualityTier;
  coarsePointer: boolean;
  renderer: string;
}

const SOFTWARE_RENDERERS = /swiftshader|llvmpipe|software|basic render/i;
const DEDICATED_GPU = /nvidia|geforce|quadro|radeon\s*(\(tm\)\s*)?(rx|pro)|intel\(r\) arc|apple m\d|apple gpu/i;

function probe(): DeviceCapabilities {
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  let renderer = "";
  let webgl = false;
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") || canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (gl) {
      webgl = true;
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    webgl = false;
  }

  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const narrow = window.innerWidth < 768;

  // The high tier (reflections, bloom) is for dedicated graphics only: on
  // integrated chips it made scrolling stutter, however many CPU cores there are.
  let tier: QualityTier = "medium";
  if (!webgl || SOFTWARE_RENDERERS.test(renderer) || cores <= 2 || memory <= 2) tier = "low";
  else if (!coarsePointer && !narrow && cores > 4 && memory > 4 && DEDICATED_GPU.test(renderer)) tier = "high";

  // Manual override for QA and support: ?quality=low|medium|high
  const forced = new URLSearchParams(window.location.search).get("quality");
  if (webgl && (forced === "low" || forced === "medium" || forced === "high")) tier = forced;

  return { webgl, tier, coarsePointer, renderer };
}

let probed: DeviceCapabilities | null = null;

/**
 * GPU-aware quality tier. `high` (dedicated graphics) gets postprocessing,
 * reflections and DPR up to 1.5; `medium` bloom-free with DPR 1.25; `low` (software GL, weak devices)
 * renders a minimal scene at DPR 1. PerformanceMonitor can lower it further.
 */
export function useDeviceQuality(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>({
    webgl: null,
    tier: "medium",
    coarsePointer: false,
    renderer: "",
  });

  useEffect(() => {
    // One probe per page view: it creates (and drops) a WebGL context, which
    // is slow enough on some drivers to matter when every 3D surface asks.
    probed ??= probe();
    setCaps(probed);
  }, []);

  return caps;
}

export const DPR_BY_TIER: Record<QualityTier, [number, number]> = {
  low: [1, 1],
  medium: [1, 1.25],
  high: [1, 1.5],
};
