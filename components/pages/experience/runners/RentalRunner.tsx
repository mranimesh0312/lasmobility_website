"use client";

import Rent360Journey from "@/components/rent360/Rent360Journey";
import old from "@/components/rent360/Rent360.module.scss";
import Scope from "./Scope";
import own from "./Runner.module.css";

/** Fetches the 3D stage (three.js comes with it) before the journey is shown. */
export function prepare() {
  return import("@/components/three/RentalStage");
}

/**
 * The Rent360 journey in 3D, as it ran on the old site, inside the new
 * shell. The two old wrappers give it what its page gave it: the Rent360
 * hues and page colour (.page) and the page gutters (.wrap).
 */
export default function RentalRunner() {
  return (
    <Scope label="3D tour of a rental" className={own.rental}>
      <div className={old.page}>
        <div className={`${old.wrap} ${own.journey}`}>
          <Rent360Journey />
        </div>
      </div>
    </Scope>
  );
}
