import type { Metadata } from "next";
import { preload } from "react-dom";
import Rent360ExperiencePage from "@/components/rent360/Rent360ExperiencePage";

export const metadata: Metadata = {
  title: "Rent360 | The Rental Journey in 3D",
  description:
    "Follow one vehicle through the twelve steps of a Rent360 rental in 3D: enquiry, quotation, booking, agreement, check-out, live tracking, check-in, invoicing and analytics.",
  alternates: { canonical: "/rent360/experience" },
};

export default function Page() {
  // The journey's vehicle: fetched alongside the scripts, not after the 3D code has loaded.
  preload("/models/concept-car.glb", { as: "fetch", crossOrigin: "anonymous" });
  return <Rent360ExperiencePage />;
}
