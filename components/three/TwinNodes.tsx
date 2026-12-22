"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { componentPositions, type ComponentId, type VehicleVariant } from "./vehicleSpecs";
import type { VehicleMaterials } from "./vehicleShared";

interface Props {
  variant: VehicleVariant;
  mats: VehicleMaterials;
  highlight: ComponentId | null;
  onComponentSelect?: (id: ComponentId) => void;
}

/** Telematics components inside the vehicle, visible (and clickable) in twin mode. */
export default function TwinNodes({ variant, mats, highlight, onComponentSelect }: Props) {
  const geo = useMemo(() => new THREE.SphereGeometry(0.07, 20, 16), []);
  useEffect(() => () => geo.dispose(), [geo]);
  const nodes = componentPositions(variant);

  return (
    <>
      {(Object.entries(nodes) as [ComponentId, [number, number, number]][]).map(([id, p]) => (
        <mesh
          key={id}
          position={p}
          geometry={geo}
          material={highlight === id ? mats.nodeActive : mats.node}
          scale={highlight === id ? 1.35 : 1}
          renderOrder={10}
          onClick={
            onComponentSelect
              ? (e) => {
                  e.stopPropagation();
                  onComponentSelect(id);
                }
              : undefined
          }
          onPointerOver={onComponentSelect ? () => (document.body.style.cursor = "pointer") : undefined}
          onPointerOut={onComponentSelect ? () => (document.body.style.cursor = "") : undefined}
        />
      ))}
    </>
  );
}
