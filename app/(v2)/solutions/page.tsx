import SolutionsHub from "@/components/pages/solutions/hub/SolutionsHub";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Solutions: fuel cost, unsafe driving, delays, theft, paperwork",
  description:
    "Start from the problem you have: fuel paid for but not burned, unsafe driving, late vehicles, theft and misuse, lapsed documents. See what the platform records.",
  path: "/solutions",
});

export default function Page() {
  return <SolutionsHub />;
}
