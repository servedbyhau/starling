/**
 * The only door between the site and the CMS: pages call these functions and get the site's
 * own types (./types). To move to another CMS, rewrite this folder and leave the components.
 */
import { createDataAttribute, stegaClean } from "next-sanity";

import { dataset, projectId, studioBasePath } from "@/sanity/env";

import {
  ABOUT_QUERY,
  CATEGORIES_QUERY,
  HOME_QUERY,
  PLAYGROUND_QUERY,
  PROJECT_QUERY,
  PROJECTS_QUERY,
  SETTINGS_QUERY,
  SITEMAP_QUERY,
} from "./queries";
import type { PROJECT_QUERY_RESULT, PROJECTS_QUERY_RESULT } from "./sanity.types";
import { fetchContent } from "./fetch";
import type {
  AboutPage,
  Block,
  Category,
  Client,
  HomePage,
  ImageAsset,
  Media,
  PlaygroundPage,
  Project,
  ProjectCard,
  Settings,
  ShareImage,
  SitemapData,
} from "./types";

export type * from "./types";

/* ---------- Mapping Sanity results to site types ---------- */

type RawImage = {
  url: string | null;
  width: number | null;
  height: number | null;
  lqip: string | null;
  hotspot: { x?: number; y?: number } | null;
} | null;

type RawMedia = NonNullable<PROJECTS_QUERY_RESULT[number]["cover"]>;
type RawProject = NonNullable<PROJECT_QUERY_RESULT>;

function toImage(raw: RawImage | undefined): ImageAsset | undefined {
  if (!raw?.url || !raw.width || !raw.height) return undefined;
  const { x, y } = raw.hotspot ?? {};
  return {
    url: raw.url,
    width: raw.width,
    height: raw.height,
    lqip: raw.lqip ?? undefined,
    focus: x !== undefined && y !== undefined ? { x, y } : undefined,
  };
}

function toMedia(raw: RawMedia | null | undefined): Media | undefined {
  if (!raw) return undefined;
  const image = toImage(raw.image);
  const video = raw.video?.url ? { url: raw.video.url, mimeType: raw.video.mimeType || undefined } : undefined;
  if (!image && !video) return undefined;
  // alt carries no click-to-edit marker: in an attribute it would make the picture, not its block,
  // the thing the admin preview selects (and screen readers would get the hidden characters).
  return { image, video, playback: raw.playback ?? "loop", alt: stegaClean(raw.alt ?? ""), caption: raw.caption ?? undefined };
}

const mediaList = (items: (RawMedia | null)[] | null | undefined) =>
  (items ?? []).map(toMedia).filter((m): m is Media => Boolean(m));

/** Splits a plain-text field into paragraphs at blank lines. */
const paragraphs = (text: string | null | undefined) =>
  (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

function toCard(raw: PROJECTS_QUERY_RESULT[number]): ProjectCard | null {
  const cover = toMedia(raw.cover);
  if (!cover) return null;
  return { slug: raw.slug, title: raw.title, categories: raw.categories, cover };
}

/**
 * One block of a project page. Blocks still missing their pictures are dropped, except in the
 * admin preview (`keepUnfinished`), where the page shows a spot to pick them.
 */
function toBlock(raw: RawProject["blocks"][number], keepUnfinished: boolean): Block | null {
  switch (raw._type) {
    case "mediaFull": {
      const media = toMedia(raw.media);
      return media || keepUnfinished ? { key: raw._key, type: "mediaFull", media } : null;
    }
    case "mediaPair": {
      const left = toMedia(raw.left);
      const right = toMedia(raw.right);
      return (left && right) || keepUnfinished ? { key: raw._key, type: "mediaPair", left, right } : null;
    }
    case "gallery": {
      const items = mediaList(raw.items);
      if (!items.length && !keepUnfinished) return null;
      return { key: raw._key, type: "gallery", layout: raw.layout ?? "grid", columns: raw.columns ?? 2, items };
    }
    case "textSection":
      return {
        key: raw._key,
        type: "textSection",
        heading: raw.heading ?? undefined,
        paragraphs: paragraphs(raw.body),
      };
    default:
      return null;
  }
}

/** First ~160 characters of a text, cut at a word, for meta descriptions. */
function excerpt(text: string | null | undefined, max = 160) {
  const flat = (text ?? "").replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, flat.lastIndexOf(" ", max - 1))}…`;
}

const isPresent = <T>(value: T | null | undefined): value is T => value !== null && value !== undefined;

/* ---------- Public API ---------- */

export async function getProjects(): Promise<ProjectCard[]> {
  const data = await fetchContent(PROJECTS_QUERY);
  return data.map(toCard).filter(isPresent);
}

/**
 * A project page. `preview` (the admin preview) also returns hidden projects, projects without a
 * cover yet and unfinished blocks, so the owner sees a new project take shape while filling it in.
 */
export async function getProject(slug: string, { preview = false } = {}): Promise<Project | null> {
  const [raw, all] = await Promise.all([fetchContent(PROJECT_QUERY, { slug, preview }), getProjects()]);
  if (!raw) return null;
  const cover = toMedia(raw.cover);
  if (!cover && !preview) return null;

  const index = all.findIndex((p) => p.slug === slug);
  const next = all.length > 1 && index !== -1 ? all[(index + 1) % all.length] : null;

  return {
    slug: raw.slug,
    title: raw.title,
    categories: raw.categories,
    id: stegaClean(raw.id),
    hidden: raw.hidden,
    subtitle: raw.subtitle ?? undefined,
    hero: toMedia(raw.hero) ?? cover,
    team: raw.team.map((m) => ({ name: m.name, role: m.role ?? undefined })),
    client: raw.client ?? undefined,
    industry: raw.industry,
    service: raw.service,
    challenge: raw.challenge ?? undefined,
    solution: raw.solution ?? undefined,
    blocks: raw.blocks.map((block) => toBlock(block, preview)).filter(isPresent),
    seo: {
      description: raw.seoDescription || excerpt(raw.challenge) || undefined,
      image: toImage(raw.seoImage) ?? cover?.image,
    },
    next: next ? { slug: next.slug, title: next.title } : null,
  };
}

/**
 * The size social networks show for link previews (1200 × 630, about 1.91:1). Sanity's CDN crops
 * to it around the hotspot set in the admin, as JPEG because some apps (Zalo, older Facebook
 * crawlers) do not read WebP.
 */
export function toShareImage(image: ImageAsset): ShareImage {
  const url = new URL(image.url);
  url.searchParams.set("w", "1200");
  url.searchParams.set("h", "630");
  url.searchParams.set("fit", "crop");
  if (image.focus) {
    url.searchParams.set("crop", "focalpoint");
    url.searchParams.set("fp-x", image.focus.x.toFixed(3));
    url.searchParams.set("fp-y", image.focus.y.toFixed(3));
  }
  url.searchParams.set("fm", "jpg");
  url.searchParams.set("q", "80");
  return { url: url.toString(), width: 1200, height: 630 };
}

/** Published pages and projects with the time each last changed. No request needed. */
export async function getSitemapData(): Promise<SitemapData> {
  const data = await fetchContent(SITEMAP_QUERY, {}, { published: true });
  const updated = (id: string) => data.pages.find((p) => p._id === id)?._updatedAt;
  return {
    pages: { home: updated("homePage"), about: updated("aboutPage"), playground: updated("playgroundPage") },
    showPlayground: data.showPlayground,
    // Same rule as the project page: one without a usable cover is a 404, so it is left out.
    projects: data.projects.filter((p) => toMedia(p.cover)).map((p) => ({ slug: p.slug, updatedAt: p._updatedAt })),
  };
}

export async function getCategories(): Promise<Category[]> {
  const data = await fetchContent(CATEGORIES_QUERY);
  return data;
}

/** For generateStaticParams at build time: published projects only, no request needed. */
export async function getProjectSlugs(): Promise<string[]> {
  const data = await fetchContent(PROJECTS_QUERY, {}, { published: true });
  return data
    .map(toCard)
    .filter(isPresent)
    .map((p) => p.slug);
}

const DEFAULT_SETTINGS: Settings = {
  siteName: "Starling",
  email: "",
  timeZone: "Asia/Ho_Chi_Minh",
  socials: [],
  menu: { playground: true, blogs: true },
  seo: {},
};

export async function getSettings(): Promise<Settings> {
  const data = await fetchContent(SETTINGS_QUERY);
  if (!data) return DEFAULT_SETTINGS;
  return {
    siteName: data.siteName || DEFAULT_SETTINGS.siteName,
    email: data.email || DEFAULT_SETTINGS.email,
    location: data.location ?? undefined,
    timeZone: data.timeZone || DEFAULT_SETTINGS.timeZone,
    socials: data.socials,
    menu: data.menu,
    seo: { description: data.seoDescription ?? undefined, image: toImage(data.seoImage) },
  };
}

export async function getHomePage(): Promise<HomePage> {
  const data = await fetchContent(HOME_QUERY);
  const selected = (data?.selectedWorks ?? []).map(toCard).filter(isPresent);
  return {
    heroTitle: data?.heroTitle ?? "",
    motto: data?.motto ?? [],
    roles: data?.roles ?? [],
    services: data?.services ?? [],
    showreel: toMedia(data?.showreel),
    works: selected.length ? selected : await getProjects(),
    ctaLines: data?.ctaLines ?? [],
    ctaButton: data?.ctaButton || "Start a project",
    clients: (data?.clients ?? [])
      .map((c): Client | null => {
        const logo = toImage(c.logo);
        return logo ? { name: c.name, logo, size: c.logoSize ?? "md" } : null;
      })
      .filter(isPresent),
  };
}

export async function getAboutPage(): Promise<AboutPage> {
  const data = await fetchContent(ABOUT_QUERY);
  return {
    title: data?.title ?? "",
    name: data?.name || "Starling",
    roles: data?.roles ?? [],
    columns: (data?.columns ?? []).map((c) => ({ title: c.title ?? undefined, paragraphs: paragraphs(c.body) })),
  };
}

export async function getPlaygroundPage(): Promise<PlaygroundPage> {
  const data = await fetchContent(PLAYGROUND_QUERY);
  return { title: data?.title ?? "", intro: data?.intro ?? undefined, items: mediaList(data?.items) };
}

export { SanityLive } from "./sanity";
export { CONTENT_CACHE_TAG } from "./fetch";

/**
 * Marks a spot of a project page in the admin preview: clicking it opens that field in the form.
 * `path` is a field path such as `cover` or `content[_key=="abc"].media`.
 */
export const projectEditAttribute = (project: string, path: string) =>
  createDataAttribute({ projectId, dataset, baseUrl: studioBasePath, id: project, type: "project", path }).toString();

/** The path of one block of a project, from its key. */
export const blockPath = (key: string) => `content[_key=="${stegaClean(key)}"]`;

/**
 * Marks a project block in the admin preview, so it can be dragged to another place,
 * duplicated or removed right on the page.
 */
export const blockEditAttribute = (project: string, key: string) => projectEditAttribute(project, blockPath(key));
