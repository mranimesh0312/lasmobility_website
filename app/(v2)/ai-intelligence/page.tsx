import AiPage from "@/components/pages/ai/AiPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "AI Intelligence",
  description:
    "What the AI in LAS Mobility does: a reading from your fleet goes in, a suggestion comes out and a person decides. See the data it uses and what it never does.",
  path: "/ai-intelligence",
});

export default function Page() {
  return <AiPage />;
}
