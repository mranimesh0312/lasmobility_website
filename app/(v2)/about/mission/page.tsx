import MissionPage from "@/components/pages/about/mission/MissionPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Mission",
  description:
    "Every vehicle visible, every action recorded, a person in charge of every decision. What LAS Mobility is built for, and how each line shows in the product today.",
  path: "/about/mission",
});

export default function Page() {
  return <MissionPage />;
}
