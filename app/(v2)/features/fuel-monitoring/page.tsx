import FeatureFrame from "@/components/pages/features/FeatureFrame";
import content from "@/components/pages/features/content/fuel-monitoring";
import FuelTankDemo from "@/components/pages/features/demos/FuelTankDemo";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Fuel monitoring",
  description: content.description,
  path: "/features/fuel-monitoring",
});

export default function Page() {
  return <FeatureFrame content={content} demo={<FuelTankDemo />} />;
}
