import type { Metadata } from "next";
import { preload } from "react-dom";
import Rent360Page from "@/components/rent360/Rent360Page";

export const metadata: Metadata = {
  title: "Rent360 | Rental & Leasing Management",
  description:
    "Rent360 by LAS Mobility: quotations, bookings, digital rental agreements, vehicle check-out and check-in, live GPS tracking, invoicing, corporate leasing and analytics on one dashboard.",
  alternates: { canonical: "/rent360" },
  openGraph: {
    title: "Rent360 by LAS Mobility | Every rental. One connected journey.",
    description: "AI-powered rental and leasing management, from the first enquiry to the final payment.",
    images: ["/rent360/rent360-poster.jpg"],
  },
};

export default function Page() {
  // The journey's vehicle: fetched alongside the scripts, not after the 3D code has loaded.
  preload("/models/concept-car.glb", { as: "fetch", crossOrigin: "anonymous" });
  return <Rent360Page />;
}
