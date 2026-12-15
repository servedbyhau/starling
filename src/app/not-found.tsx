import type { Metadata } from "next";

import { NotFoundContent } from "@/components/sites/starling/NotFound";
import { SiteChrome } from "@/components/sites/starling/SiteChrome";

export const metadata: Metadata = { title: "Page not found" };

/** Unknown URLs: the root layout has no header or footer, so add them here. */
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  );
}
