/*
 * The site's own content types. Components only use these, never Sanity's shapes,
 * so the CMS can be swapped by rewriting src/lib/content alone.
 */

export type ImageAsset = {
  url: string;
  width: number;
  height: number;
  /** Tiny base64 preview shown while the image loads. */
  lqip?: string;
  /** Point to keep in frame when the image is cropped, 0–1 from the top-left. */
  focus?: { x: number; y: number };
};

export type Media = {
  image?: ImageAsset;
  video?: { url: string; mimeType?: string };
  /** loop: autoplay, muted, looping clip. player: controls, sound, loads on play. */
  playback: "loop" | "player";
  alt: string;
  caption?: string;
};

export type Category = { title: string; slug: string };

export type ProjectCard = {
  slug: string;
  title: string;
  categories: Category[];
  cover: Media;
};

/**
 * A block of a project page. On the public site every block is complete. In the admin preview
 * blocks still being filled in are kept, with their missing pictures left undefined, so the
 * page can show "pick a picture" spots where they go.
 */
export type Block =
  | { key: string; type: "mediaFull"; media?: Media }
  | { key: string; type: "mediaPair"; left?: Media; right?: Media }
  | { key: string; type: "gallery"; layout: "grid" | "rows"; columns: number; items: Media[] }
  | { key: string; type: "textSection"; heading?: string; paragraphs: string[] };

export type Project = Omit<ProjectCard, "cover"> & {
  /** Document id, for click-to-edit and drag-and-drop in the admin preview. */
  id: string;
  /** Hidden from the site; only the admin preview shows it. */
  hidden: boolean;
  subtitle?: string;
  /** Always set on the public site (a project needs a cover); may be missing in the admin preview. */
  hero?: Media;
  team: { name: string; role?: string }[];
  client?: string;
  industry: string[];
  service: string[];
  challenge?: string;
  solution?: string;
  blocks: Block[];
  seo: { description?: string; image?: ImageAsset };
  /** The project after this one in the Work order (wraps around). */
  next: { slug: string; title: string } | null;
};

export type Client = { name: string; logo: ImageAsset; size: "sm" | "md" | "lg" };

export type Settings = {
  siteName: string;
  email: string;
  location?: string;
  timeZone: string;
  socials: { label: string; url: string }[];
  /** Optional menu entries the admin can switch off; their pages then answer 404. */
  menu: { playground: boolean; blogs: boolean };
  seo: { description?: string; image?: ImageAsset };
};

export type HomePage = {
  heroTitle: string;
  motto: string[];
  roles: string[];
  services: string[];
  showreel?: Media;
  works: ProjectCard[];
  ctaLines: string[];
  ctaButton: string;
  clients: Client[];
};

export type AboutPage = {
  title: string;
  name: string;
  roles: string[];
  columns: { title?: string; paragraphs: string[] }[];
};

export type PlaygroundPage = { title: string; intro?: string; items: Media[] };

/** An image sized for link previews on social networks. */
export type ShareImage = { url: string; width: number; height: number };

export type SitemapData = {
  /** ISO time each page last changed; missing when the page was never saved in the admin. */
  pages: { home?: string; about?: string; playground?: string };
  /** Playground is switched off in the admin: leave it out. */
  showPlayground: boolean;
  projects: { slug: string; updatedAt: string }[];
};
