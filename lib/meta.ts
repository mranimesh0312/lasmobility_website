import type { Metadata } from "next";
import { SITE } from "@/data/site";

interface PageMeta {
  /** Without the brand; the layout adds " | LAS Mobility". */
  title: string;
  /** One or two plain sentences, about 150 characters. */
  description: string;
  /** The page's own path, starting with a slash. "/" for the home page. */
  path: string;
  /** Pages that must stay out of search: previews, thank-you. */
  noindex?: boolean;
  /** Use the title as it is, with no brand added. */
  absoluteTitle?: boolean;
}

/**
 * Title, description, canonical address and share-card text for one page.
 * Every v2 page calls this, so no page is left with the site-wide default.
 */
export function pageMeta({ title, description, path, noindex, absoluteTitle }: PageMeta): Metadata {
  const url = path === "/" ? "/" : path.replace(/\/$/, "");
  const shareTitle = absoluteTitle ? title : `${title} | ${SITE.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: "en_IN",
      url,
      title: shareTitle,
      description,
      images: [{ url: "/og/las-mobility.png", width: 1200, height: 630, alt: "LAS Mobility: fleet tracking and rental management" }],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
