/** Sanity project settings. The project ID and dataset are public (they appear in every API URL). */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "bmidt8lz";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2026-12-01";

/** Where the admin (Sanity Studio) is mounted on the site. */
export const studioBasePath = "/admin";
