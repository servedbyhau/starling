import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

import { CONTENT_CACHE_TAG } from "@/lib/content";

/**
 * Called by a Sanity webhook on every Publish, unpublish or delete. Visitors' browsers already
 * refresh pages live (SanityLive), but only while someone has the site open; this makes the
 * very next request (a visitor, Google, a link preview) get the new content either way.
 *
 * The webhook signs each call with SANITY_REVALIDATE_SECRET; unsigned calls are refused.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ message: "Webhook is not configured" }, { status: 500 });

  // `true`: wait until Sanity's API returns the new content before clearing the cache.
  const { isValidSignature, body } = await parseBody<{ _type?: string }>(request, secret, true);
  if (!isValidSignature) return NextResponse.json({ message: "Invalid signature" }, { status: 401 });

  // expire 0: the next request rebuilds with fresh content instead of being served the old page.
  revalidateTag(CONTENT_CACHE_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true, type: body?._type ?? null });
}
