# Starling

Personal portfolio of Starling (Thuỳ Trang), a multidisciplinary designer and illustrator based in Ho Chi Minh City, Vietnam.

## Pages

| Route | Content |
| --- | --- |
| `/` | Home: intro, showreel, selected works, call to action, clients |
| `/work` | All works |
| `/work/gitlab-duo` | Gitlab Duo case study |
| `/about` | About |
| `/playground` | Playground |
| `/blogs` | Blogs (coming soon) |

## Stack

Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. Requires Node.js 24 or later.

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run check   # lint, typecheck and production build
```

## Editing content

- Text, works, clients and case studies: `src/components/sites/starling/data.ts`
- Styles: `src/components/sites/starling/starling.module.css`
- Images: `public/sites/starling/`

To add a case study, add an entry to `caseStudies` in `data.ts`, put its images in `public/sites/starling/projects/<slug>/`, and set `hasCaseStudy: true` on the matching work.

## Fonts

The design uses PP Mori and PP Neue Montreal, which are commercial fonts. The site uses Hanken Grotesk until licensed font files are added through `next/font/local` in `src/app/layout.tsx`.
