import Hub from "@/components/pages/features/hub/Hub";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Fleet management features",
  description:
    "Live tracking, trip replay, alerts, routes, driver safety and identification, fuel and temperature monitoring. See what each part of the vehicle reads.",
  path: "/features",
});

export default function Page() {
  return <Hub />;
}
