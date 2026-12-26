import ThankYou from "@/components/pages/contact/ThankYou";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Request received",
  description: "Your demo request reached LAS Mobility. What happens next, and how to reach us directly if it is urgent.",
  path: "/thank-you",
  noindex: true,
});

export default function ThankYouPage() {
  return <ThankYou />;
}
