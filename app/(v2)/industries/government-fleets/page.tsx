import IndustryPage from "@/components/pages/industries/IndustryPage";
import { industryContent } from "@/components/pages/industries/content";
import GovernmentScene from "@/components/pages/industries/scenes/GovernmentScene";
import AuditEntry from "@/components/pages/industries/widgets/AuditEntry";
import { pageMeta } from "@/lib/meta";

const content = industryContent("government-fleets");

export const metadata = pageMeta({ title: content.metaTitle, description: content.description, path: content.href });

export default function GovernmentFleetsPage() {
  return <IndustryPage content={content} scene={<GovernmentScene />} widget={<AuditEntry />} />;
}
