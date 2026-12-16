import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogsPage } from "@/components/sites/starling/InfoPages";
import { getSettings } from "@/lib/content";

/** Kept out of search results (and the sitemap) while the page only says "Coming soon". */
export const metadata: Metadata = { title: "Blogs", robots: { index: false, follow: true } };

export default async function Page() {
  // Switched off in the admin (Cài đặt chung → Menu trên site).
  if (!(await getSettings()).menu.blogs) notFound();
  return <BlogsPage />;
}
