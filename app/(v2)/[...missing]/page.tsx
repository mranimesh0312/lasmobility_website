import type { Metadata } from "next";
import { notFound } from "next/navigation";

/* The browser tab and search engines read the title from here: when a page
   asks for "not found" itself, the not-found file's own metadata is not used. */
export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Any address no page claims ends here, so the v2 "not found" page shows. */
export default function Missing() {
  notFound();
}
