import PartnersPage from "@/components/pages/about/partners/PartnersPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Partners",
  description:
    "What LAS Mobility reads through Teltonika, Concox GT06 and Galileosky trackers, and how installers, resellers and white-label franchises work with us.",
  path: "/about/partners",
});

export default function Page() {
  return <PartnersPage />;
}
