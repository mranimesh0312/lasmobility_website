import FeatureFrame from "@/components/pages/features/FeatureFrame";
import content from "@/components/pages/features/content/live-tracking";
import LiveTrackingDemo from "@/components/pages/features/demos/LiveTrackingDemo";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Live vehicle tracking",
  description: content.description,
  path: "/features/live-tracking",
});

export default function Page() {
  return <FeatureFrame content={content} demo={<LiveTrackingDemo />} />;
}
