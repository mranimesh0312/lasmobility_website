import FeatureFrame from "@/components/pages/features/FeatureFrame";
import content, { planned } from "@/components/pages/features/content/dash-cam-dvr";
import DashCamPlan from "@/components/pages/features/demos/DashCamPlan";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Dash cam (planned)",
  description: content.description,
  path: "/features/dash-cam-dvr",
});

export default function Page() {
  return <FeatureFrame content={content} demo={<DashCamPlan />} planned={planned} />;
}
