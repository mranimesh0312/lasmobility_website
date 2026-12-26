import RentalTour from "@/components/pages/experience/RentalTour";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "The Rent360 rental journey in 3D",
  description:
    "Follow one vehicle through a rental in 3D, from enquiry to return and invoice, with the Rent360 screen for each step. It loads only when you press start.",
  path: "/rent360/experience",
});

export default function Rent360ExperiencePage() {
  return <RentalTour />;
}
