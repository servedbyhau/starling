# Starling — page brief

Source: "Personal Website Starling.pdf" (20 pages, 1920px-wide frames). Pages with content: 1 (Home), 2 (Gitlab Duo case study), 3 (About), 9 (Playground). Pages 4–8 and 10–20 are empty frames.

## Routes
| Route | Design page | Notes |
| --- | --- | --- |
| `/` | p1 | Hero, showreel image, Selected Works, CTA, Selected Clients, footer |
| `/work` | — | Not in the design: the works grid from Home |
| `/work/gitlab-duo` | p2 | The design has no nav on this page; the global nav is kept. The yellow block at the end became a "Next project" link |
| `/about` | p3 | |
| `/playground` | p9 | The headline repeats the About headline, as in the design |
| `/blogs` | — | Not in the design: placeholder in the Playground layout |
| Contact | — | The nav's CONTACT and "Start a project" open `mailto:starlingpham@gmail.com` |

## Tokens
- Periwinkle `#7894F8`, nav pill `#191919` with a 55% white border, beige `#F1ECE8`, yellow `#F4DC74`, tag pill `#2D2D2D`, muted text `#A6A6A6`, rules white at 75%.
- Fonts in the design: PP Mori Regular / Regular Italic (text), PP Neue Montreal Bold (logo). Both are commercial, so Hanken Grotesk stands in (`src/app/layout.tsx`).
- Layout uses design pixels × `--u` (`100vw / 1920`). Phones (< 768px) have their own sizes.

## Verified at 1920px
Baselines and section edges on Home, About, Playground and the case study are within 2px of the PDF.

## Assets
`public/sites/starling/`, extracted from the PDF with pdf.js. The case-study pair images are cropped to the area visible in the design.

## Open content questions
- Tags on the work cards: the design draws empty pills. All tags except Gitlab's are guesses (`data.ts`).
- The Gitlab Duo case-study copy is the design's placeholder text about "DAYY".
- Only Gitlab has a case study. The other cards are not links.
