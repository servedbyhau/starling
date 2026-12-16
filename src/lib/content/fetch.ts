import type { ClientReturn, QueryParams } from "next-sanity";

import { sanityFetch } from "./sanity";

/** Cache tag on every content query; see /api/revalidate. */
export const CONTENT_CACHE_TAG = "content";

/**
 * Runs a GROQ query for the site.
 *
 * For visitors this reads published content. Inside the admin's visual preview (draft mode)
 * next-sanity reads drafts instead and hides click-to-edit markers in the text. The markers
 * are invisible characters, so the result is still plain strings at runtime and keeps the
 * clean TypeGen types; fields the code compares are excluded from markers in ./sanity.ts.
 *
 * `published: true` skips the draft-mode check, for code that runs outside a request
 * (generateStaticParams at build time).
 *
 * Every query also carries CONTENT_CACHE_TAG, so the Publish webhook (/api/revalidate) can
 * clear all cached content at once, even when nobody has the site open.
 */
export async function fetchContent<const Q extends string>(
  query: Q,
  params: QueryParams = {},
  { published = false }: { published?: boolean } = {},
): Promise<ClientReturn<Q, unknown>> {
  const { data } = published
    ? await sanityFetch({ query, params, perspective: "published", stega: false, tags: [CONTENT_CACHE_TAG] })
    : await sanityFetch({ query, params, tags: [CONTENT_CACHE_TAG] });
  return data as ClientReturn<Q, unknown>;
}
