import FeatureFrame from "@/components/pages/features/FeatureFrame";
import content from "@/components/pages/features/content/driver-safety";
import DriverScoreDemo from "@/components/pages/features/demos/DriverScoreDemo";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Driver safety score",
  description: content.description,
  path: "/features/driver-safety",
});

export default function Page() {
  return <FeatureFrame content={content} demo={<DriverScoreDemo />} />;
}
