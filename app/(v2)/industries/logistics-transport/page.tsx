import IndustryPage from "@/components/pages/industries/IndustryPage";
import { industryContent } from "@/components/pages/industries/content";
import LogisticsScene from "@/components/pages/industries/scenes/LogisticsScene";
import FuelTrace from "@/components/pages/industries/widgets/FuelTrace";
import { pageMeta } from "@/lib/meta";

const content = industryContent("logistics-transport");

export const metadata = pageMeta({ title: content.metaTitle, description: content.description, path: content.href });

export default function LogisticsTransportPage() {
  return <IndustryPage content={content} scene={<LogisticsScene />} widget={<FuelTrace />} />;
}
