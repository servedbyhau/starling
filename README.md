# Starling

Personal portfolio of Starling (Thuỳ Trang), a multidisciplinary designer and illustrator based in Ho Chi Minh City, Vietnam.

## Pages

| Route | Content |
| --- | --- |
| `/` | Home: intro, showreel, selected works, call to action, clients |
| `/work` | All projects, filterable by category |
| `/work/<slug>` | A project page, built from blocks in the admin |
| `/about` | About |
| `/playground` | Playground |
| `/blogs` | Blogs (coming soon) |
| `/admin` | Admin (Sanity Studio), where all content is edited |

## Stack

- Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. Requires Node.js 24 or later.
- [Sanity](https://www.sanity.io) for content, images and videos. The Studio is embedded at `/admin`; project `bmidt8lz`, dataset `production`.

## Development

```bash
npm install
cp .env.example .env.local
npm run dev       # http://localhost:3000, admin at http://localhost:3000/admin
npm run check     # lint, typecheck and production build
npm run typegen   # regenerate query result types after changing schemas or queries
```

The admin only accepts sign-ins from origins listed under API → CORS origins in the Sanity project settings (`http://localhost:3000` locally, plus the production domain).

`SANITY_API_READ_TOKEN` (optional, server-side only) is a Viewer token, created under API → Tokens with access to drafts. It turns on the admin's visual preview. Without it the site works and shows published content only.

## Editing content

Everything shown on the site is edited at `/admin`: projects and their blocks, categories, clients, the home, About and Playground pages, and general settings (email, location, social links, SEO). Pressing **Publish** updates the site within seconds.

The **Xem trực quan** tab (Sanity Presentation) shows the real site next to the form. Unpublished changes appear in it a few seconds after typing, and clicking text or an image on the page opens its field. Visitors keep seeing the published version. Draft mode is set per browser by `/api/draft-mode/enable`; `/api/draft-mode/disable` (the **Thoát** link on the preview bar) turns it off.

A project page has a fixed top (title, tagline, hero, Team / Client / Industry / Service, Challenge, Solution) followed by blocks the owner arranges by drag and drop:

| Block | Use |
| --- | --- |
| Media toàn ngang | One full-width image or video |
| 2 media cạnh nhau | Two images or videos side by side |
| Bộ sưu tập | Several images in a grid (1–4 columns) or in justified rows |
| Đoạn chữ | A small heading and paragraphs |

Videos are uploaded to Sanity. Short clips (MP4 H.264, 720p, no sound, under 5 MB) autoplay in a loop and load only when they come near the screen; longer videos (under 60 MB) show a play button and load nothing until played. Keep files small: the Sanity Free plan includes 100 GB of bandwidth per month.

## Code map

| Path | Role |
| --- | --- |
| `src/app/(site)/` | Public pages |
| `src/app/admin/` | The embedded Studio |
| `src/app/api/draft-mode/` | Turns the visual preview (draft mode) on and off |
| `src/sanity/` | Studio config: schemas, sidebar structure, visual preview routes |
| `src/lib/content/` | The only code that talks to Sanity: queries, generated types, mapping to the site's own types |
| `src/components/sites/starling/` | Page components, block renderer, media and video components, styles |

## Fonts

The design uses PP Mori and PP Neue Montreal, which are commercial fonts. The site uses Hanken Grotesk until licensed font files are added through `next/font/local` in `src/app/layout.tsx`.
