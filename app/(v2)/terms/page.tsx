import LegalPage from "@/components/pages/legal/LegalPage";
import { TERMS } from "@/components/pages/legal/text";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: TERMS.metaTitle,
  description: TERMS.metaDescription,
  path: "/terms",
});

export default function TermsPage() {
  return <LegalPage doc={TERMS} />;
}
