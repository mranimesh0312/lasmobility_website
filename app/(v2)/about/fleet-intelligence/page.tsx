import ReportsPage from "@/components/pages/about/reports/ReportsPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Reports and analytics",
  description:
    "46 standard reports in nine categories, a custom report builder, scheduled email delivery, and export to PDF, Excel, CSV and Word. See the index.",
  path: "/about/fleet-intelligence",
});

export default function Page() {
  return <ReportsPage />;
}
