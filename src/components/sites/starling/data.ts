/** Content of the Starling site, taken from the "Personal Website Starling" design (PDF). */

export const SITE_NAME = "Starling";
export const EMAIL = "starlingpham@gmail.com";
export const MAILTO = `mailto:${EMAIL}`;
export const ASSETS = "/sites/starling";

export type NavItem = { label: string; href: string };

export const navItems: NavItem[] = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Playground", href: "/playground" },
  { label: "Blogs", href: "/blogs" },
];

export const contactItem: NavItem = { label: "Contact", href: MAILTO };

export const heroTitle =
  "I turn concept ideas into visual experiences through illustration, motion, and graphic design.";

export const location = "Ho Chi Minh City, Vietnam";
export const timeZone = "Asia/Ho_Chi_Minh";

export const motto = [
  "I believe in possibilities.",
  "There is always another way",
  "to see, think, and create.",
  "I choose to keep exploring.",
];

export const roles = ["Creative Designer /", "Illustrator / Motion Designer"];

export const services = [
  "Illustration",
  "Visual Communication",
  "Motion Design",
  "Creative & Marketing Design",
  "Explainer Video",
];

export type Work = {
  slug: string;
  title: string;
  /** Shown as pills under the cover. The design only drew empty pills: replace with the real tags. */
  tags: string[];
  cover: string;
  /** Whether /work/<slug> has a case study. */
  hasCaseStudy?: boolean;
};

export const works: Work[] = [
  {
    slug: "gitlab-duo",
    title: "Gitlab",
    tags: ["Explainer Video", "Technology", "Media"],
    cover: `${ASSETS}/works/gitlab.webp`,
    hasCaseStudy: true,
  },
  {
    slug: "tempus-one",
    title: "Tempus One",
    tags: ["Motion Design", "Branding"],
    cover: `${ASSETS}/works/tempus-one.webp`,
  },
  {
    slug: "nasa-launching",
    title: "Nasa Launching",
    tags: ["Illustration", "Motion Design"],
    cover: `${ASSETS}/works/nasa-launching.webp`,
  },
  {
    slug: "pubgm",
    title: "PUBGM",
    tags: ["Illustration", "Gaming"],
    cover: `${ASSETS}/works/pubgm.webp`,
  },
  {
    slug: "judgement-realm",
    title: "Judgement Realm",
    tags: ["Illustration", "Gaming"],
    cover: `${ASSETS}/works/judgement-realm.webp`,
  },
  {
    slug: "uber",
    title: "Uber",
    tags: ["Illustration", "Explainer Video"],
    cover: `${ASSETS}/works/uber.webp`,
  },
];

export const workHref = (work: Work) => (work.hasCaseStudy ? `/work/${work.slug}` : undefined);

export const clients = [
  { name: "VNG Games", src: `${ASSETS}/clients/vng-games.png`, width: 552, height: 384, h: 122 },
  { name: "GitLab", src: `${ASSETS}/clients/gitlab.png`, width: 693, height: 151, h: 66 },
  { name: "Samsung", src: `${ASSETS}/clients/samsung.png`, width: 1682, height: 257, h: 44 },
];

export const aboutTitle = "Driven by curiosity, shaped by experimentation.";
export const aboutRoles = ["Multidisciplinary Designer /", "Illustrator / Visual Storyteller"];

export const aboutColumns: { title: string; paragraphs: string[] }[] = [
  {
    title: "01 — Introduction",
    paragraphs: [
      "I'm Thuỳ Trang, a multidisciplinary designer and illustrator based in Ho Chi Minh City, Vietnam.",
      "With 4+ years of experience across illustration, graphic design, and motion, I work at the intersection of visual storytelling and design. My practice spans different mediums and creative disciplines, allowing me to approach ideas from multiple perspectives and translate them into meaningful visual experiences.",
    ],
  },
  {
    title: "02 — Creative Approach",
    paragraphs: [
      "I believe good design goes beyond a single discipline. I'm naturally curious about how things work, how ideas connect, and how different visual languages can communicate a message.",
      "From developing illustrations and brand visuals to crafting storyboards, motion graphics, and digital experiences, I enjoy exploring the possibilities of each medium and finding the right visual direction for every project.",
    ],
  },
  {
    title: "03 — Experience & Practice",
    paragraphs: [
      "Throughout my career, I've collaborated on projects across diverse industries, working with creative teams to develop visual solutions for campaigns, brands, digital platforms, and video content.",
      "My experience ranges from concept development and art direction to illustration, visual design, animation, and post-production. I'm comfortable navigating different stages of the creative process, adapting to new challenges, and bringing ideas from initial concepts to final execution.",
    ],
  },
];

export const playgroundIntro =
  "Starling has created thousands of works over her career, from personal projects to commissions for brands. Starling believes that whatever you make, you should always find joy.";

export type CaseStudy = {
  slug: string;
  title: string;
  subtitle: string;
  hero: string;
  client: string;
  industry: string[];
  service: string[];
  challenge: string;
  solution: string;
  /** Two portrait images shown side by side. */
  pair: [string, string];
  /** Full-width images after the pair. */
  gallery: string[];
  /** Slug of the work linked at the bottom of the page. */
  next: string;
};

const gitlab = `${ASSETS}/projects/gitlab-duo`;

export const caseStudies: CaseStudy[] = [
  {
    slug: "gitlab-duo",
    title: "Gitlab Duo",
    subtitle: "Explainer Video",
    hero: `${gitlab}/hero.webp`,
    client: "Gitlab",
    industry: ["Technology", "Media"],
    service: ["Explainer Video"],
    // The design still carries this placeholder copy about DAYY: replace it with the Gitlab Duo story.
    challenge:
      "DAYY stands at the intersection of digital innovation and creative execution, a 0-to-1 partner for ambitious companies. As the studio evolved, its brand needed to reflect sharper positioning, faster impact, and a bolder spirit. The challenge: craft a visual identity that communicates DAYY’s hybrid nature, part consultancy, part creative studio, while signaling a “Let’s rethink tomorrow” mindset.",
    solution:
      "We built a brand system that captures DAYY’s momentum and vision. The new all-caps logo anchors the identity with strength and confidence. A dynamic gradient system, inspired by light emerging from the horizon, reflects the brand’s core promise: “Let’s rethink tomorrow.” The result is a design language that bridges strategy and imagination, while keeping the brand intentionally minimal.",
    pair: [`${gitlab}/new-project.webp`, `${gitlab}/workflow.webp`],
    gallery: [`${gitlab}/elements.webp`, `${gitlab}/key-visual.webp`],
    next: "tempus-one",
  },
];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
export const getWork = (slug: string) => works.find((w) => w.slug === slug);
