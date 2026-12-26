import WhyPage from "@/components/pages/about/why/WhyPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Why LAS Mobility",
  description:
    "Seven things that are different about LAS Mobility, each one something you can ask to see on a demo call. And a plain list of what the product does not do today.",
  path: "/about/why-las-mobility",
});

export default function Page() {
  return <WhyPage />;
}
