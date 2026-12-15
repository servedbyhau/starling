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
        <MediaFill media={work.cover} sizes="(max-width: 767px) 100vw, 47vw" priority={priority} />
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

/** Black section with a title and two columns of work cards. */
export function WorksSection({
  title,
  works,
  headingLevel = "h2",
  className,
  filter,
}: {
  title: string;
  works: ProjectCard[];
  headingLevel?: "h1" | "h2";
  className?: string;
  /** Optional controls shown between the title and the grid. */
  filter?: React.ReactNode;
}) {
  const Heading = headingLevel;
  return (
    <section className={[s.works, className].filter(Boolean).join(" ")}>
      <Heading className={s.sectionTitle}>{title}</Heading>
      {filter}
      <div className={s.grid}>
        {works.map((work, i) => (
          <WorkCard
            key={work.slug}
            work={work}
            priority={headingLevel === "h1" && i < 2}
            heading={headingLevel === "h1" ? "h2" : "h3"}
          />
        ))}
      </div>
    </section>
  );
}

/** Renders *text* as italics: the admin's way to mark the emphasised word. */
function withItalics(line: string) {
  return line.split(/(\*[^*]+\*)/).map((part, i) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*") ? <em key={i}>{part.slice(1, -1)}</em> : part,
  );
}

export function CallToAction({ lines, button, email }: { lines: string[]; button: string; email: string }) {
  if (!lines.length) return null;
  return (
    <section className={s.cta}>
      <h2 className={s.ctaTitle}>
        {lines.map((line, i) => (
          <span key={i}>{withItalics(line)}</span>
        ))}
      </h2>
      <a href={mailto(email)} className={s.ctaButton}>
        {button}
      </a>
    </section>
  );
}

/** Logo heights in design units, by the size chosen in the admin. */
const LOGO_HEIGHT = { sm: 44, md: 66, lg: 122 } as const;

export function SelectedClients({ clients }: { clients: Client[] }) {
  if (!clients.length) return null;
  return (
    <section className={s.clients}>
      <h2 className={s.sectionTitle}>Selected Clients</h2>
      <ul className={s.logos}>
        {clients.map((client) => (
          <li
            key={client.name}
            style={{ "--logo-h": `calc(${LOGO_HEIGHT[client.size]} * var(--u))` } as React.CSSProperties}
          >
            <Image
              src={client.logo.url}
              alt={client.name}
              width={client.logo.width}
              height={client.logo.height}
              sizes="400px"
            />
          </li>
        ))}
      </ul>
      <hr className={`${s.rule} ${s.clientsRule}`} />
    </section>
  );
}

/** Periwinkle footer: email call-out and the black bar. */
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
      <p className={s.email}>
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
          <ul className={s.socials} aria-label="Social media">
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
