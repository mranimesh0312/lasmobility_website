import type { Metadata } from "next";
import AiSection from "@/components/pages/home/AiSection";
import FleetBoard from "@/components/pages/home/FleetBoard";
import Hero from "@/components/pages/home/hero/Hero";
import IndustriesRoad from "@/components/pages/home/IndustriesRoad";
import Numbers from "@/components/pages/home/Numbers";
import Questions from "@/components/pages/home/Questions";
import RentStrip from "@/components/pages/home/RentStrip";
import TruckDay from "@/components/pages/home/TruckDay";
import DemoCall from "@/components/shell/DemoCall";
import Later from "@/components/ui/Later";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "LAS Mobility: fleet tracking and rental management software",
  absoluteTitle: true,
  description:
    "Track trucks, buses, vans and cars live. Manage fuel, drivers, maintenance and rentals in one system. Follow a vehicle in the demo, then book a call.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Numbers />
      <Later paintLate><TruckDay /></Later>
      <Later paintLate><FleetBoard /></Later>
      <Later paintLate><RentStrip /></Later>
      <Later paintLate><IndustriesRoad /></Later>
      <Later paintLate><AiSection /></Later>
      <Later paintLate><Questions /></Later>
      <Later paintLate><DemoCall source="home" /></Later>
    </>
  );
}
