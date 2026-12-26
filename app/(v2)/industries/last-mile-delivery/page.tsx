import IndustryPage from "@/components/pages/industries/IndustryPage";
import { industryContent } from "@/components/pages/industries/content";
import LastMileScene from "@/components/pages/industries/scenes/LastMileScene";
import VanStatus from "@/components/pages/industries/widgets/VanStatus";
import { pageMeta } from "@/lib/meta";

const content = industryContent("last-mile-delivery");

export const metadata = pageMeta({ title: content.metaTitle, description: content.description, path: content.href });

export default function LastMileDeliveryPage() {
  return <IndustryPage content={content} scene={<LastMileScene />} widget={<VanStatus />} />;
}
