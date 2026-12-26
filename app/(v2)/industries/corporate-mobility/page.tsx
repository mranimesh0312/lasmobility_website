import IndustryPage from "@/components/pages/industries/IndustryPage";
import { industryContent } from "@/components/pages/industries/content";
import CorporateScene from "@/components/pages/industries/scenes/CorporateScene";
import DriverScores from "@/components/pages/industries/widgets/DriverScores";
import { pageMeta } from "@/lib/meta";

const content = industryContent("corporate-mobility");

export const metadata = pageMeta({ title: content.metaTitle, description: content.description, path: content.href });

export default function CorporateMobilityPage() {
  return <IndustryPage content={content} scene={<CorporateScene />} widget={<DriverScores />} />;
}
