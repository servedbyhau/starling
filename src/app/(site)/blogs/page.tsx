import type { Metadata } from "next";

import { BlogsPage } from "@/components/sites/starling/InfoPages";

/** Kept out of search results (and the sitemap) while the page only says "Coming soon". */
export const metadata: Metadata = { title: "Blogs", robots: { index: false, follow: true } };

export default function Page() {
  return <BlogsPage />;
}
