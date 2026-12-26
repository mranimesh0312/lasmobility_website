import FeatureFrame from "@/components/pages/features/FeatureFrame";
import content from "@/components/pages/features/content/temperature-monitoring";
import TempLimitsDemo from "@/components/pages/features/demos/TempLimitsDemo";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Temperature monitoring",
  description: content.description,
  path: "/features/temperature-monitoring",
});

export default function Page() {
  return <FeatureFrame content={content} demo={<TempLimitsDemo />} />;
}
