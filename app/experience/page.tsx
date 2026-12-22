import type { Metadata } from "next";
import { preload } from "react-dom";
import ExperiencePage from "@/components/home/ExperiencePage";

export const metadata: Metadata = {
  title: "The Platform in 3D",
  description:
    "An interactive 3D walk through LAS Mobility: live GPS tracking, vehicle telemetry, the digital twin and the fleet dashboard, shown on one vehicle.",
  alternates: { canonical: "/experience" },
};

export default function Page() {
  // The vehicle model: fetched alongside the scripts, not after the 3D code has loaded.
  preload("/models/concept-car.glb", { as: "fetch", crossOrigin: "anonymous" });
  return <ExperiencePage />;
}
