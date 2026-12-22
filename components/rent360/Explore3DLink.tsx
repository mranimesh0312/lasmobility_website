"use client";

import Link from "next/link";
import { preload } from "react-dom";
import { Box } from "lucide-react";

/** Start fetching the 3D journey's code and vehicle as soon as the visitor aims at the button. */
function warm() {
  void import("@/components/three/RentalStage");
  preload("/models/concept-car.glb", { as: "fetch", crossOrigin: "anonymous" });
}

/** Opens the Rent360 journey in 3D, which lives on a page of its own. */
export default function Explore3DLink({ className, children = "Explore in 3D" }: { className?: string; children?: React.ReactNode }) {
  return (
    <Link href="/rent360/experience" className={className} onPointerEnter={warm} onFocus={warm} onTouchStart={warm}>
      <Box size={16} aria-hidden="true" /> {children}
    </Link>
  );
}
