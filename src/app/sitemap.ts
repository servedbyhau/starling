import type { MetadataRoute } from "next";

import { getSitemapData } from "@/lib/content";
import { absoluteUrl } from "@/lib/site-url";

/**
 * /sitemap.xml: every public page, so search engines find new projects without waiting for a link.
 * Blogs is left out while it only says "Coming soon".
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { pages, projects, showPlayground } = await getSitemapData();
  const newestProject = projects
    .map((p) => p.updatedAt)
    .sort()
    .at(-1);

  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    ...(lastModified ? { lastModified } : {}),
  });

  return [
    entry("/", pages.home),
    entry("/work", newestProject),
    ...projects.map((p) => entry(`/work/${p.slug}`, p.updatedAt)),
    entry("/about", pages.about),
    ...(showPlayground ? [entry("/playground", pages.playground)] : []),
  ];
}
