import TechnologyPage from "@/components/pages/about/technology/TechnologyPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Technology",
  description:
    "How a tracker's message reaches your screen, and how an immobilize command gets back: tracker, parser, queue, a database per franchise, web and mobile app.",
  path: "/about/technology",
});

export default function Page() {
  return <TechnologyPage />;
}
