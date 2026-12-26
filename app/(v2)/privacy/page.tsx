import LegalPage from "@/components/pages/legal/LegalPage";
import { PRIVACY } from "@/components/pages/legal/text";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: PRIVACY.metaTitle,
  description: PRIVACY.metaDescription,
  path: "/privacy",
});

export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY} />;
}
