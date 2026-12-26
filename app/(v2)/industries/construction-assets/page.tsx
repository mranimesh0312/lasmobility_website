import IndustryPage from "@/components/pages/industries/IndustryPage";
import { industryContent } from "@/components/pages/industries/content";
import ConstructionScene from "@/components/pages/industries/scenes/ConstructionScene";
import EngineHours from "@/components/pages/industries/widgets/EngineHours";
import { pageMeta } from "@/lib/meta";

const content = industryContent("construction-assets");

export const metadata = pageMeta({ title: content.metaTitle, description: content.description, path: content.href });

export default function ConstructionAssetsPage() {
  return <IndustryPage content={content} scene={<ConstructionScene />} widget={<EngineHours />} />;
}
