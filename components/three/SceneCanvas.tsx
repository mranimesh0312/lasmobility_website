"use client";

import { Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import ThreeErrorBoundary from "./ThreeErrorBoundary";
import WebGLFallback from "./WebGLFallback";
import { DPR_BY_TIER, useDeviceQuality } from "@/hooks/useDeviceQuality";
import { useExperienceStore, type QualityTier } from "@/stores/experienceStore";

const ORDER: QualityTier[] = ["low", "medium", "high"];

/** Exposes R3F's invalidate() to code outside the Canvas (scroll handlers). */
export const sceneInvalidators = new Set<() => void>();
export const invalidateScenes = () => sceneInvalidators.forEach((fn) => fn());

function InvalidateBridge({ visible }: { visible: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    sceneInvalidators.add(invalidate);
    return () => {
      sceneInvalidators.delete(invalidate);
    };
  }, [invalidate]);
  // Coming back on screen (or to the tab) after a resize leaves a cleared
  // drawing buffer; a demand canvas must be asked for a fresh frame.
  useEffect(() => {
    if (visible) invalidate();
  }, [visible, invalidate]);
  return null;
}

/**
 * Mounted inside Suspense, so it runs once lazy content (environment map,
 * screen textures) has resolved. Without it a demand canvas whose last
 * requested frame came before the content arrived stays blank.
 */
function ReadyKick({ on }: { on: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!on) return;
    let n = 0;
    let id = 0;
    const tick = () => {
      invalidate();
      if (++n < 30) id = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, [invalidate, on]);
  return null;
}

/**
 * Compiles every shader in the scene before the first frame is drawn.
 *
 * Drawing an uncompiled scene makes the driver build its shaders one after
 * the other on the main thread: seconds of a frozen page on integrated
 * graphics (Direct3D in particular). With KHR_parallel_shader_compile the
 * same work runs in the driver's own threads, all programs at once, while
 * the page stays responsive; the canvas starts rendering when they are done.
 * Hidden layers are included, so nothing compiles later in mid-scroll.
 * Without the extension this is a no-op and shaders compile on first use.
 */
function Warmup({ offscreenPass, onDone }: { offscreenPass: boolean; onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let live = true;
    let timer = 0;
    let target: THREE.WebGLRenderTarget | null = null;
    const started = performance.now();
    const finish = () => {
      if (!live) return;
      live = false;
      window.clearTimeout(timer);
      onDone();
    };
    try {
      if (!gl.extensions.has("KHR_parallel_shader_compile")) {
        finish();
        return;
      }
      // A postprocessed scene is drawn into a render target, which selects
      // different shader variants (linear output, no tone mapping).
      if (offscreenPass) {
        target = new THREE.WebGLRenderTarget(1, 1);
        gl.setRenderTarget(target);
      }
      // Hold the programs, not the materials: a material disposed while we
      // wait (a prop change) must not stall or break the poll.
      type Program = { isReady: () => boolean | null };
      const programs = new Set<Program>();
      const compile = () =>
        gl.compile(scene, camera).forEach((m) => {
          const program = (gl.properties.get(m) as { currentProgram?: Program }).currentProgram;
          if (program) programs.add(program);
        });
      compile();
      // Materials that change shader variant at runtime (userData.warmVariants,
      // e.g. opaque paint that turns transparent for the x-ray twin) get those
      // variants compiled now as well; each material keeps both programs.
      type Props = Record<string, unknown>;
      const variants = new Map<THREE.Material, Props[]>();
      scene.traverse((o) => {
        const mat = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        for (const m of Array.isArray(mat) ? mat : mat ? [mat] : []) {
          const list = m.userData?.warmVariants as Props[] | undefined;
          if (Array.isArray(list) && list.length) variants.set(m, list);
        }
      });
      let rounds = 0;
      variants.forEach((list) => (rounds = Math.max(rounds, list.length)));
      for (let r = 0; r < rounds; r++) {
        const restore: [Props, Props][] = [];
        variants.forEach((list, m) => {
          const next = list[r];
          if (!next) return;
          const props = m as unknown as Props;
          const prev: Props = {};
          for (const key in next) {
            prev[key] = props[key];
            props[key] = next[key];
          }
          restore.push([props, prev]);
        });
        compile();
        for (const [props, prev] of restore) {
          Object.assign(props, prev);
          (props as unknown as THREE.Material).needsUpdate = true;
        }
      }
      if (target) gl.setRenderTarget(null);
      const poll = () => {
        if (!live) return;
        let pending = false;
        for (const program of Array.from(programs)) {
          try {
            // null: the program is gone or the context was lost; do not wait for it.
            if (program.isReady() === false) {
              pending = true;
              break;
            }
          } catch {
            // same
          }
        }
        if (!pending || performance.now() - started > 8000) finish();
        else timer = window.setTimeout(poll, 16);
      };
      poll();
    } catch {
      if (target) gl.setRenderTarget(null);
      finish();
    }
    return () => {
      live = false;
      window.clearTimeout(timer);
      target?.dispose();
    };
    // Once per canvas: later additions compile when first drawn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

interface SceneCanvasProps {
  /** The scene, or a function of the device tier (known before the canvas mounts). */
  children: ReactNode | ((tier: QualityTier) => ReactNode);
  className?: string;
  camera?: { position: [number, number, number]; fov: number };
  /** Keep rendering every frame while visible (animated scenes). Otherwise on demand. */
  continuous?: boolean;
  label: string;
  /**
   * Something opaque covers the scene (the hero film): stop drawing. The
   * first frames are still drawn, so textures and buffers are on the GPU and
   * the scene is ready the moment it is uncovered.
   */
  paused?: boolean;
  /** Force a tier (e.g. smaller secondary scenes). */
  maxTier?: QualityTier;
  onTier?: (tier: QualityTier) => void;
}

/**
 * Canvas wrapper shared by every 3D surface:
 * - demand rendering by default, paused entirely while offscreen
 * - device-aware DPR; on desktop PerformanceMonitor can step the tier down
 *   when frames drop, on touch screens the tier never changes after mount
 *   (a step-down resizes the canvas and swaps scene detail, which shows up
 *   as a blink in the middle of a scroll)
 * - shaders compiled in the background before the first frame (Warmup), then
 *   the canvas fades in: nothing is drawn half-built and the page never freezes
 * - WebGL-unavailable and runtime-error fallbacks
 */
export default function SceneCanvas({ children, className, camera, continuous = false, label, paused = false, maxTier, onTier }: SceneCanvasProps) {
  const caps = useDeviceQuality();
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  // warm: shaders are compiled, frames may start. shown: a frame has been drawn.
  const [warm, setWarm] = useState(false);
  const [shown, setShown] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  const [primed, setPrimed] = useState(false);
  useEffect(() => {
    if (!shown) return;
    const id = window.setTimeout(() => setPrimed(true), 700);
    return () => window.clearTimeout(id);
  }, [shown]);
  const held = paused && primed;
  useEffect(() => {
    if (!warm || !visible || shown) return;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setShown(true));
    });
    return () => cancelAnimationFrame(id);
  }, [warm, visible, shown]);
  // Steps taken down from the device's tier by PerformanceMonitor (desktop only).
  const [drop, setDrop] = useState(0);
  const base = maxTier && ORDER.indexOf(maxTier) < ORDER.indexOf(caps.tier) ? maxTier : caps.tier;
  const tier = ORDER[Math.max(0, ORDER.indexOf(base) - drop)];
  const setQuality = useExperienceStore((s) => s.setQuality);
  // A tier forced with ?quality= (QA, support) is not stepped down automatically,
  // and neither is the one a phone or tablet starts with.
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    setLocked(
      /^(low|medium|high)$/.test(new URLSearchParams(window.location.search).get("quality") ?? "") ||
        // Phones and tablets keep the tier they start with.
        window.matchMedia("(pointer: coarse), (max-width: 1023px)").matches
    );
  }, []);

  useEffect(() => {
    if (caps.webgl === null) return;
    onTier?.(tier);
    if (!maxTier) setQuality(tier);
  }, [caps.webgl, tier, onTier, maxTier, setQuality]);

  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === "visible" && el.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  if (caps.webgl === false) {
    return (
      <div ref={wrapper} className={className} style={{ position: "relative" }}>
        <WebGLFallback />
      </div>
    );
  }

  return (
    <div ref={wrapper} className={className} style={{ position: "relative" }} aria-label={label} role="img">
      {caps.webgl && (
        <ThreeErrorBoundary fallback={<WebGLFallback message="The 3D scene could not start on this device." />}>
          <Canvas
            frameloop={!visible || !warm || held ? "never" : continuous ? "always" : "demand"}
            style={{ opacity: shown ? 1 : 0, transition: "opacity 0.6s ease" }}
            dpr={DPR_BY_TIER[tier]}
            // The canvas size is all the scene needs: re-measuring on every
            // scroll re-set the drawing buffer while the page was moving.
            resize={{ scroll: false }}
            camera={camera ?? { position: [6, 1.6, 6], fov: 32 }}
            gl={{
              antialias: tier !== "high",
              powerPreference: tier === "low" ? "low-power" : "high-performance",
              alpha: false,
              stencil: false,
            }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1;
              gl.outputColorSpace = THREE.SRGBColorSpace;
              // Offscreen passes (the baked contact shadow) must clear to
              // transparent; an opaque canvas otherwise clears them to solid
              // black and the shadow plane shows up as a dark square.
              gl.setClearAlpha(0);
            }}
          >
            {/* R3F disposes the renderer and forces context loss on unmount. */}
            <InvalidateBridge visible={visible && warm && !held} />
            {!locked && <PerformanceMonitor onDecline={() => setDrop((d) => Math.min(2, d + 1))} flipflops={2} />}
            <Suspense fallback={null}>
              {typeof children === "function" ? children(tier) : children}
              <Warmup offscreenPass={tier === "high"} onDone={onWarm} />
              <ReadyKick on={warm} />
            </Suspense>
          </Canvas>
        </ThreeErrorBoundary>
      )}
    </div>
  );
}
