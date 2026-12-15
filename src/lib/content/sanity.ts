import { createClient } from "next-sanity";
import { defineLive } from "next-sanity/live";

import { apiVersion, dataset, projectId } from "@/sanity/env";

export const client = createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: "published" });

/**
 * sanityFetch caches every query with tags; <SanityLive /> listens to Sanity and refreshes
 * the pages whose content changed as soon as the owner presses Publish.
 */
export const { sanityFetch, SanityLive } = defineLive({ client });
