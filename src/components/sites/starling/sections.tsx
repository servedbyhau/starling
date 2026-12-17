import Image from "next/image";
import Link from "next/link";

import type { Client, ProjectCard } from "@/lib/content";

import { mailto } from "./mailto";
import { MediaFill } from "./Media";
import s from "./starling.module.css";

function WorkCard({ work, priority, heading: Title }: { work: ProjectCard; priority?: boolean; heading: "h2" | "h3" }) {
  return (
    <Link
      href={`/work/${work.slug}`}
      className={s.card}
      data-categories={work.categories.map((c) => c.slug).join(" ")}
    >
      <div className={s.cardMedia}>
        <MediaFill media={work.cover} sizes="(max-width: 700px) 100vw, 48vw" priority={priority} playback="loop" />
      </div>
      {work.categories.length > 0 && (
        <ul className={s.tags} aria-label="Categories">
          {work.categories.map((category) => (
            <li key={category.slug} className={s.tag}>
              {category.title}
            </li>
          ))}
        </ul>
      )}
      <Title className={s.cardTitle}>{work.title}</Title>
    </Link>
  );
}

/** Black section: a rule, a grey title and two columns of work cards. */
export function WorksSection({
  title,
  works,
  headingLevel = "h2",
  cardHeadingLevel = "h3",
  priority = false,
  moreLink = false,
  filter,
}: {
  title: string;
  works: ProjectCard[];
  headingLevel?: "h1" | "h2";
  cardHeadingLevel?: "h2" | "h3";
  /** Load the first two covers early (the grid is near the top of the page). */
  priority?: boolean;
  /** Show "All Works ↗" under the grid. */
  moreLink?: boolean;
  /** Optional category filter (fixed at the bottom of the window). */
  filter?: React.ReactNode;
}) {
  const Heading = headingLevel;
  return (
    <section className={s.works}>
      <hr className={s.rule} />
      <Heading className={s.sectionTitle}>{title}</Heading>
      {filter}
      <div className={s.grid}>
        {works.map((work, i) => (
          <WorkCard key={work.slug} work={work} priority={priority && i < 2} heading={cardHeadingLevel} />
        ))}
      </div>
      {moreLink && (
        <p className={s.more}>
          <Link href="/work">All Works ↗</Link>
        </p>
      )}
    </section>
  );
}

/** Renders *text* as italics: the admin's way to mark the emphasised word. */
function withItalics(line: string) {
  return line.split(/(\*[^*]+\*)/).map((part, i) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*") ? <em key={i}>{part.slice(1, -1)}</em> : part,
  );
}

/** Beige call to action in the right half; on Home it takes the place of "Get in touch". */
export function CallToAction({ lines, button, email }: { lines: string[]; button: string; email: string }) {
  if (!lines.length) return null;
  return (
    <section className={s.cta}>
      <div className={s.ctaBody}>
        <h2 className={s.ctaTitle}>
          {lines.map((line, i) => (
            <span key={i}>{withItalics(line)}</span>
          ))}
        </h2>
        <a href={mailto(email)} className={s.ctaButton}>
          {button} ↗
        </a>
      </div>
    </section>
  );
}

/** Logo heights in layout units, by the size chosen in the admin. */
const LOGO_HEIGHT = { sm: 3.3, md: 5, lg: 9.2 } as const;

/** How many times the logo list is repeated in each half of the strip, so it always fills the width. */
const copiesFor = (count: number) => Math.max(1, Math.ceil(8 / count));

function LogoGroup({ clients, hidden }: { clients: Client[]; hidden?: boolean }) {
  const copies = copiesFor(clients.length);
  return (
    <ul className={s.marqueeGroup} aria-hidden={hidden || undefined}>
      {Array.from({ length: copies }, (_, copy) =>
        clients.map((client) => (
          <li
            key={`${copy}-${client.name}`}
            style={{ "--logo-h": `calc(${LOGO_HEIGHT[client.size]} * var(--b))` } as React.CSSProperties}
          >
            <Image
              src={client.logo.url}
              alt={hidden || copy > 0 ? "" : client.name}
              width={client.logo.width}
              height={client.logo.height}
              sizes="400px"
            />
          </li>
        )),
      )}
    </ul>
  );
}

/** Periwinkle band with the client logos sliding by; the list is drawn twice so the loop is seamless. */
export function SelectedClients({ clients }: { clients: Client[] }) {
  if (!clients.length) return null;
  const seconds = copiesFor(clients.length) * clients.length * 5;
  return (
    <section className={s.clients}>
      <h2 className={s.sectionTitle}>Selected Clients</h2>
      <div className={s.marquee}>
        <div className={s.marqueeTrack} style={{ "--marquee-time": `${seconds}s` } as React.CSSProperties}>
          <LogoGroup clients={clients} />
          <LogoGroup clients={clients} hidden />
        </div>
      </div>
    </section>
  );
}

/** "Get in touch" (hidden on Home, where the call to action stands in) and the dark bar. */
export function Footer({
  email,
  siteName,
  socials,
}: {
  email: string;
  siteName: string;
  socials: { label: string; url: string }[];
}) {
  return (
    <footer className={s.footer}>
      <p className={s.getInTouch}>
        Get in touch at
        <br />
        <a href={mailto(email)}>
          <em>{email}</em>
        </a>
      </p>
      <div className={s.footerBar}>
        <span>
          © {new Date().getFullYear()} {siteName}
        </span>
        {socials.length > 0 && (
          <ul aria-label="Social media">
            {socials.map((social) => (
              <li key={social.url}>
                <a href={social.url} target="_blank" rel="noopener noreferrer">
                  {social.label} ↗
                </a>
              </li>
            ))}
          </ul>
        )}
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
