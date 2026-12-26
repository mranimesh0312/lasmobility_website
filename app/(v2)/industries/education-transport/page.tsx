import IndustryPage from "@/components/pages/industries/IndustryPage";
import { industryContent } from "@/components/pages/industries/content";
import EducationScene from "@/components/pages/industries/scenes/EducationScene";
import RunStops from "@/components/pages/industries/widgets/RunStops";
import { pageMeta } from "@/lib/meta";

const content = industryContent("education-transport");

export const metadata = pageMeta({ title: content.metaTitle, description: content.description, path: content.href });

export default function EducationTransportPage() {
  return <IndustryPage content={content} scene={<EducationScene />} widget={<RunStops />} />;
}
