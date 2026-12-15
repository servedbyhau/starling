import type { Metadata } from "next";

import { SiteChrome } from "@/components/sites/starling/SiteChrome";
import { getSettings } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { siteName, seo } = await getSettings();
  return {
    title: { default: `${siteName} — Illustrator, Motion & Graphic Designer`, template: `%s — ${siteName}` },
    description: seo.description,
    openGraph: {
      siteName,
      images: seo.image ? [{ url: seo.image.url, width: seo.image.width, height: seo.image.height }] : undefined,
    },
  };
}

/** Public pages. Content refreshes live on Publish. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteChrome>{children}</SiteChrome>;
}
