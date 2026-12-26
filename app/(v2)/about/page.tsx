import AboutPage from "@/components/pages/about/AboutPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "About us",
  description:
    "LAS Mobility is a brand of LAS Tech Pvt. Ltd. in Gurugram. We make a fleet tracking platform and Rent360, its rental desk. Company details and how we work.",
  path: "/about",
});

export default function Page() {
  return <AboutPage />;
}
