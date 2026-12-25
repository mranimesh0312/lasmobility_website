import { notFound } from "next/navigation";

/** Any address no page claims ends here, so the v2 "not found" page shows. */
export default function Missing() {
  notFound();
}
