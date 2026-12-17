import { defineQuery } from "next-sanity";

/* GROQ queries. `npm run typegen` turns them into result types in sanity.types.ts. */

const image = `"url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip, hotspot`;
const media = `{ "image": image{ ${image} }, "video": video.asset->{ url, mimeType }, playback, alt, caption }`;
/** Gallery and Playground items: an image or a video file, shaped like ${media} for the site. */
const item = `{
  _type == "imageItem" => { "image": { ${image} }, "video": null, "playback": null, alt, caption },
  _type == "videoItem" => { "image": poster{ ${image} }, "video": asset->{ url, mimeType }, playback, alt, caption }
}`;
const visible = `_type == "project" && defined(slug.current) && hidden != true`;
const card = `"slug": slug.current, title, "categories": coalesce(categories[]->{ title, "slug": slug.current }, []), "cover": cover${media}`;

export const PROJECTS_QUERY = defineQuery(`*[${visible}] | order(orderRank) { ${card} }`);

/** `$preview`: the admin preview also shows hidden projects, so the owner can still edit them. */
export const PROJECT_QUERY = defineQuery(`*[_type == "project" && slug.current == $slug && ($preview || hidden != true)][0] {
  "id": _id,
  "hidden": hidden == true,
  ${card},
  subtitle,
  "hero": coalesce(hero, cover)${media},
  "team": coalesce(team[]{ name, role }, []),
  client,
  "industry": coalesce(industry, []),
  "service": coalesce(service, []),
  challenge,
  solution,
  "blocks": coalesce(content[]{
    _key,
    _type,
    _type == "mediaFull" => { "media": media${media} },
    _type == "mediaPair" => { "left": left${media}, "right": right${media} },
    _type == "gallery" => { layout, columns, "items": items[]${item} },
    _type == "textSection" => { heading, body }
  }, []),
  seoDescription,
  "seoImage": seoImage{ ${image} }
}`);

export const SETTINGS_QUERY = defineQuery(`*[_id == "settings"][0] {
  siteName, email, location, timeZone,
  "socials": coalesce(socials[]{ label, url }, []),
  "menu": { "playground": hidePlayground != true, "blogs": hideBlogs != true },
  seoDescription,
  "seoImage": seoImage{ ${image} }
}`);

export const HOME_QUERY = defineQuery(`*[_id == "homePage"][0] {
  heroTitle,
  "motto": coalesce(motto, []),
  "roles": coalesce(roles, []),
  "services": coalesce(services, []),
  "showreel": showreel${media},
  "selectedWorks": coalesce(selectedWorks[defined(@->slug.current) && @->hidden != true]->{ ${card} }, []),
  "ctaLines": coalesce(ctaLines, []),
  ctaButton,
  "clients": coalesce(clients[defined(@->logo.asset)]->{ name, logoSize, "logo": logo{ ${image} } }, [])
}`);

export const ABOUT_QUERY = defineQuery(`*[_id == "aboutPage"][0] {
  title, name,
  "roles": coalesce(roles, []),
  "columns": coalesce(columns[]{ title, body }, [])
}`);

export const PLAYGROUND_QUERY = defineQuery(`*[_id == "playgroundPage"][0] {
  title, intro,
  "items": coalesce(items[]${item}, [])
}`);

/** Categories that at least one visible project uses, in the admin's order. */
export const CATEGORIES_QUERY = defineQuery(
  `*[_type == "category" && defined(slug.current) && count(*[${visible} && references(^._id)]) > 0] | order(orderRank) { title, "slug": slug.current }`,
);

/** For the sitemap: when each public page last changed. */
export const SITEMAP_QUERY = defineQuery(`{
  "projects": *[${visible}] | order(orderRank) { "slug": slug.current, _updatedAt, "cover": cover${media} },
  "pages": *[_id in ["homePage", "aboutPage", "playgroundPage"]] { _id, _updatedAt },
  "showPlayground": *[_id == "settings"][0].hidePlayground != true
}`);
