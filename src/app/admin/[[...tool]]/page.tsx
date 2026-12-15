import { NextStudio } from "next-sanity/studio";

import config from "../../../../sanity.config";

export const dynamic = "force-static";

export { metadata, viewport } from "next-sanity/studio";

/** The admin: Sanity Studio, where the owner edits all content. */
export default function AdminPage() {
  return <NextStudio config={config} />;
}
