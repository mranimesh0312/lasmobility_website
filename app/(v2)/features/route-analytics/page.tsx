import FeatureFrame from "@/components/pages/features/FeatureFrame";
import content from "@/components/pages/features/content/route-analytics";
import TripReplayDemo from "@/components/pages/features/demos/TripReplayDemo";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Trip history and replay",
  description: content.description,
  path: "/features/route-analytics",
});

export default function Page() {
  return <FeatureFrame content={content} demo={<TripReplayDemo />} />;
}
