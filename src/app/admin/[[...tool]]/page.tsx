import type { Metadata } from "next";
import { NextStudio, metadata as studioMetadata } from "next-sanity/studio";

import config from "../../../../sanity.config";

export const dynamic = "force-static";

export const metadata: Metadata = { ...studioMetadata, title: "Admin — Starling" };

export { viewport } from "next-sanity/studio";

/** The admin: Sanity Studio, where the owner edits all content. */
export default function AdminPage() {
  return <NextStudio config={config} />;
}
