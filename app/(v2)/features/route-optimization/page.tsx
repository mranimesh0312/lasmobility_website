import FeatureFrame from "@/components/pages/features/FeatureFrame";
import content from "@/components/pages/features/content/route-optimization";
import RoutePlanDemo from "@/components/pages/features/demos/RoutePlanDemo";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Saved routes, checkpoints and off-route detection",
  description: content.description,
  path: "/features/route-optimization",
});

export default function Page() {
  return <FeatureFrame content={content} demo={<RoutePlanDemo />} />;
}
