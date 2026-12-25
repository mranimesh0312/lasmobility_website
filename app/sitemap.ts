import type { MetadataRoute } from "next";
import { ALL_ROUTES, SITE } from "@/data/site";

/** Every public page, from the same list the navigation and footer use. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ALL_ROUTES.map((route) => ({
    url: `${SITE.url}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
