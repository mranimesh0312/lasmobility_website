import CareersPage from "@/components/pages/careers/CareersPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Careers",
  description:
    "Open roles at LAS Mobility, listed by team. Read what each job is and what we look for, then apply on the page with your resume.",
  path: "/careers",
});

export default function Page() {
  return <CareersPage />;
}
