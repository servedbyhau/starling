import { createClient } from "next-sanity";
import { defineLive } from "next-sanity/live";

import { apiVersion, dataset, projectId, studioBasePath } from "@/sanity/env";

/** Fields whose value the code reads as a setting rather than shows as text: never mark them for click-to-edit. */
const NOT_EDITABLE_TEXT = new Set(["playback", "timeZone", "logoSize"]);

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: "published",
  // Click-to-edit markers, used only while the admin previews drafts (see defineLive below).
  stega: {
    studioUrl: studioBasePath,
    filter: (props) => {
      const field = props.sourcePath.at(-1);
      if (typeof field === "string" && NOT_EDITABLE_TEXT.has(field)) return false;
      return props.filterDefault(props);
    },
  },
});

/**
 * Read-only (Viewer) token, server-side only. With it, the admin's "Xem trực quan" tab shows
 * unpublished drafts on the real site, updated as the owner types. Without it the site still
 * works and shows published content only.
 */
export const previewToken = process.env.SANITY_API_READ_TOKEN;

/**
 * sanityFetch caches every query with tags; <SanityLive /> listens to Sanity and refreshes
 * the pages whose content changed as soon as the owner presses Publish. In draft mode
 * (inside the admin preview) it reads drafts and adds click-to-edit markers instead.
 */
export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: previewToken,
  browserToken: previewToken,
});
