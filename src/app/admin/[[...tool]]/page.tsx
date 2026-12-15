import type { Metadata } from "next";
import { NextStudio, metadata as studioMetadata } from "next-sanity/studio";

import { SanityLive } from "@/lib/content";

import config from "../../../../sanity.config";

export const dynamic = "force-static";

export const metadata: Metadata = { ...studioMetadata, title: "Admin — Starling" };

export { viewport } from "next-sanity/studio";

/**
 * The admin: Sanity Studio, where the owner edits all content.
 * <SanityLive /> here makes every Publish refresh the site's cached pages right away,
 * even when nobody has the public site open.
 */
export default function AdminPage() {
  return (
    <>
      <NextStudio config={config} />
      {/* Published changes only. With draft events (the admin preview turns draft mode on for
          this origin) every keystroke would refresh the admin page and blank it while typing. */}
      <SanityLive includeDrafts={false} />
    </>
  );
}
