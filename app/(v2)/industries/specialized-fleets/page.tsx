import IndustryPage from "@/components/pages/industries/IndustryPage";
import { industryContent } from "@/components/pages/industries/content";
import SpecialisedScene from "@/components/pages/industries/scenes/SpecialisedScene";
import SosAlerts from "@/components/pages/industries/widgets/SosAlerts";
import { pageMeta } from "@/lib/meta";

const content = industryContent("specialized-fleets");

export const metadata = pageMeta({ title: content.metaTitle, description: content.description, path: content.href });

export default function SpecializedFleetsPage() {
  return <IndustryPage content={content} scene={<SpecialisedScene />} widget={<SosAlerts />} />;
}
