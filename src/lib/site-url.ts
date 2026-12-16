/**
 * The site's public address, used for canonical links, share images, the sitemap and robots.txt.
 *
 * 1. NEXT_PUBLIC_SITE_URL, if set (e.g. https://starling.vn).
 * 2. On Vercel, the project's production address. Vercel sets it to the custom domain once one
 *    is added, so connecting a domain needs no change here.
 * 3. Otherwise the local dev server.
 */
function resolveSiteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

export const siteUrl = resolveSiteUrl();

/** Absolute URL for a path on this site, e.g. absoluteUrl("/work") → https://…/work */
export const absoluteUrl = (path: string) => new URL(path, siteUrl).toString();

/** Link-preview picture when the admin has none set: drawn by src/app/share-image.png/route.tsx. */
export const DEFAULT_SHARE_IMAGE = { url: "/share-image.png", width: 1200, height: 630 };
