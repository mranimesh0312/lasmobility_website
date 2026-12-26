import PlatformTour from "@/components/pages/experience/PlatformTour";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "The platform in 3D",
  description:
    "A 3D tour of the LAS Mobility platform: one tracked vehicle on the road, what it reports, and the screens that show it. It loads only when you press start.",
  path: "/experience",
});

export default function ExperiencePage() {
  return <PlatformTour />;
}
