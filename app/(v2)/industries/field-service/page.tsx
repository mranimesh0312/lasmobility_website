import IndustryPage from "@/components/pages/industries/IndustryPage";
import { industryContent } from "@/components/pages/industries/content";
import FieldScene from "@/components/pages/industries/scenes/FieldScene";
import ExpenseLedger from "@/components/pages/industries/widgets/ExpenseLedger";
import { pageMeta } from "@/lib/meta";

const content = industryContent("field-service");

export const metadata = pageMeta({ title: content.metaTitle, description: content.description, path: content.href });

export default function FieldServicePage() {
  return <IndustryPage content={content} scene={<FieldScene />} widget={<ExpenseLedger />} />;
}
