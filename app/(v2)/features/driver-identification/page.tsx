import FeatureFrame from "@/components/pages/features/FeatureFrame";
import content from "@/components/pages/features/content/driver-identification";
import DriverKeyDemo from "@/components/pages/features/demos/DriverKeyDemo";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Driver identification by iButton and RFID",
  description: content.description,
  path: "/features/driver-identification",
});

export default function Page() {
  return <FeatureFrame content={content} demo={<DriverKeyDemo />} />;
}
