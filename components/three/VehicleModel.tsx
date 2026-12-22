"use client";

import { Component, useEffect, type MutableRefObject, type ReactNode } from "react";
import { HERO_VARIANT, type ComponentId, type VehicleVariant } from "./vehicleSpecs";
import ProceduralVehicle from "./ProceduralVehicle";
import ConceptCar, { preloadConceptCar } from "./ConceptCar";
import type { VehicleAnimState } from "./vehicleShared";

export { defaultAnimState } from "./vehicleShared";
export type { VehicleAnimState } from "./vehicleShared";

interface VehicleModelProps {
  /** Defaults to the hero vehicle (the glTF concept car). */
  variant?: VehicleVariant;
  paint: { color: string; metalness: number; roughness: number };
  anim?: MutableRefObject<VehicleAnimState>;
  /** Highlighted twin component (twin demo). */
  highlight?: ComponentId | null;
  onComponentSelect?: (id: ComponentId) => void;
  /** Lower detail for low-tier devices. */
  lowDetail?: boolean;
  /** Colour of the inspection scan band (anim.scan). */
  scanColor?: string;
  /** Fires when the final geometry is in the scene. */
  onReady?: () => void;
}

/** A failed model download must not take the whole canvas down. */
class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    if (process.env.NODE_ENV !== "production") console.warn("[VehicleModel] glTF unavailable, using the procedural body", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

if (typeof window !== "undefined") preloadConceptCar();

function Ready({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return null;
}

/**
 * The vehicle shown on every 3D surface. The hero variant is a glTF model,
 * preloaded with the page, with a procedural body of the same proportions
 * standing in if it cannot be fetched; SUV, sedan and van are
 * procedural. All of them share one material set and one animation contract
 * (paint cross-fade, wheel spin, lamps, hazards, x-ray twin).
 */
export default function VehicleModel({ variant = HERO_VARIANT, paint, anim, highlight = null, onComponentSelect, lowDetail = false, scanColor, onReady }: VehicleModelProps) {
  const procedural = (
    <>
      <ProceduralVehicle variant={variant} paint={paint} anim={anim} highlight={highlight} onComponentSelect={onComponentSelect} lowDetail={lowDetail} scanColor={scanColor} />
      <Ready onReady={onReady} />
    </>
  );
  if (variant !== "concept") return procedural;
  return (
    <ModelBoundary fallback={procedural}>
      {/* No Suspense here: the file is preloaded with the page and the canvas
          waits for it, so the scene is built and its shaders compiled once,
          with no stand-in body swapped out a moment later. */}
      <ConceptCar paint={paint} anim={anim} highlight={highlight} onComponentSelect={onComponentSelect} lowDetail={lowDetail} scanColor={scanColor} onReady={onReady} />
    </ModelBoundary>
  );
}
