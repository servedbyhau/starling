import type { Metadata } from "next";
import { stegaClean } from "next-sanity";
import { preconnect } from "react-dom";

import { SiteChrome } from "@/components/sites/starling/SiteChrome";
import { getSettings, toShareImage } from "@/lib/content";
import { DEFAULT_SHARE_IMAGE } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  // stegaClean: no click-to-edit markers in the tab title while previewing drafts.
  const { siteName, seo } = stegaClean(await getSettings());
  return {
    title: { default: `${siteName} — Illustrator, Motion & Graphic Designer`, template: `%s — ${siteName}` },
    ...(seo.description ? { description: seo.description } : {}),
    // Each page sets its own canonical address; none here, or every page would inherit "/".
    openGraph: {
      type: "website",
      siteName,
      images: [seo.image ? toShareImage(seo.image) : DEFAULT_SHARE_IMAGE],
    },
  };
}

/** Public pages. Content refreshes live on Publish. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  // Images and videos come from Sanity's CDN: open the connection before the first one is found.
  preconnect("https://cdn.sanity.io");
  return <SiteChrome>{children}</SiteChrome>;
}
