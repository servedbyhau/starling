import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/site-url";

/** /robots.txt: search engines may read the site, but not the admin or the API, and get the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
