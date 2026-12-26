import type { Metadata } from "next";
import NotFound from "@/components/pages/misc/NotFound";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Served with status 404 for any address no page claims (see [...missing]). */
export default function NotFoundPage() {
  return <NotFound />;
}
