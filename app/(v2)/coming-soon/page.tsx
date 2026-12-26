import ComingSoon from "@/components/pages/misc/ComingSoon";
import { FEATURES } from "@/data/site";
import { pageMeta } from "@/lib/meta";

/** Named in the description, so search results say what is on the list. */
const planned = FEATURES.filter((f) => f.status === "planned").map((f) => f.name);

export const metadata = pageMeta({
  title: "Coming soon",
  description: `What is planned for LAS Mobility and not in the product yet${planned.length > 0 ? `: ${planned.join(", ")}` : ""}. Planned means not available, and no dates are promised.`,
  path: "/coming-soon",
});

export default function ComingSoonPage() {
  return <ComingSoon />;
}
