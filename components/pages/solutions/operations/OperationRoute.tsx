import { pageMeta } from "@/lib/meta";
import { operationBySlug } from "./content";
import OperationPage from "./OperationPage";
import OrgChart from "./OrgChart";
import RunStrip from "./RunStrip";

/** Title, description and address for one operation page. */
export function operationMeta(slug: string) {
  const c = operationBySlug(slug);
  return pageMeta({ title: c.metaTitle, description: c.description, path: c.href });
}

/**
 * One operation page, by its slug. Five of them show a run sheet; the
 * enterprise page has no single vehicle, so it shows the organisation.
 */
export default function OperationRoute({ slug }: { slug: string }) {
  const content = operationBySlug(slug);
  return <OperationPage content={content} visual={content.run ? <RunStrip run={content.run} /> : <OrgChart />} />;
}
