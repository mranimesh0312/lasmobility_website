import FeatureFrame from "@/components/pages/features/FeatureFrame";
import content from "@/components/pages/features/content/smart-alerts";
import AlertRuleDemo from "@/components/pages/features/demos/AlertRuleDemo";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Fleet alerts and alert rules",
  description: content.description,
  path: "/features/smart-alerts",
});

export default function Page() {
  return <FeatureFrame content={content} demo={<AlertRuleDemo />} />;
}
