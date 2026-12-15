import type { Metadata } from "next";

import { BlogsPage } from "@/components/sites/starling/InfoPages";

export const metadata: Metadata = { title: "Blogs" };

export default function Page() {
  return <BlogsPage />;
}
