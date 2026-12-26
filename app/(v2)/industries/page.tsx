import ByFeature from "@/components/pages/industries/hub/ByFeature";
import IndustriesHub from "@/components/pages/industries/hub/IndustriesHub";
import DemoCall from "@/components/shell/DemoCall";
import Later from "@/components/ui/Later";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Fleet tracking by industry",
  description:
    "Eight kinds of fleet, from trucks and school buses to tippers and ambulances. Pick yours to see its daily problems and the feature that deals with each.",
  path: "/industries",
});

export default function IndustriesPage() {
  return (
    <>
      <IndustriesHub />
      <Later><ByFeature /></Later>
      <Later><DemoCall source="industries hub" /></Later>
    </>
  );
}
