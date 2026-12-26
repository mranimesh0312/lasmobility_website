import Rent360 from "@/components/pages/rent360/Rent360";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Rent360: rental and leasing desk",
  description:
    "Follow one rental from enquiry to invoice: quotation, reservation, check-out, agreement, return and invoice, each on the product screen that handles it.",
  path: "/rent360",
});

export default function Rent360Page() {
  return <Rent360 />;
}
