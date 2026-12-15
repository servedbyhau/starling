import Image from "next/image";
import Link from "next/link";

import { clients, EMAIL, MAILTO, workHref, type Work } from "./data";
import s from "./starling.module.css";

function WorkCard({ work, priority }: { work: Work; priority?: boolean }) {
  const href = workHref(work);
  const body = (
    <>
      <div className={s.cardMedia}>
        <Image
          src={work.cover}
          alt={work.title}
          fill
          priority={priority}
          sizes="(max-width: 767px) 100vw, 47vw"
          className="object-cover"
        />
      </div>
      <ul className={s.tags} aria-label="Tags">
        {work.tags.map((tag) => (
          <li key={tag} className={s.tag}>
            {tag}
          </li>
        ))}
      </ul>
      <h3 className={s.cardTitle}>{work.title}</h3>
    </>
  );
  return href ? (
    <Link href={href} className={s.card}>
      {body}
    </Link>
  ) : (
    <article className={s.card}>{body}</article>
  );
}

/** Black section with a title and two columns of work cards. */
export function WorksSection({
  title,
  works,
  headingLevel = "h2",
  className,
}: {
  title: string;
  works: Work[];
  headingLevel?: "h1" | "h2";
  className?: string;
}) {
  const Heading = headingLevel;
  return (
    <section className={[s.works, className].filter(Boolean).join(" ")}>
      <Heading className={s.sectionTitle}>{title}</Heading>
      <div className={s.grid}>
        {works.map((work, i) => (
          <WorkCard key={work.slug} work={work} priority={headingLevel === "h1" && i < 2} />
        ))}
      </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section className={s.cta}>
      <h2 className={s.ctaTitle}>
        <span>
          Let’s <em>co-create</em>
        </span>
        <span>something</span>
        <span>great for your</span>
        <span>brand.</span>
      </h2>
      <a href={MAILTO} className={s.ctaButton}>
        Start a project
      </a>
    </section>
  );
}

export function SelectedClients() {
  return (
    <section className={s.clients}>
      <h2 className={s.sectionTitle}>Selected Clients</h2>
      <ul className={s.logos}>
        {clients.map((client) => (
          <li key={client.name} style={{ "--logo-h": `calc(${client.h} * var(--u))` } as React.CSSProperties}>
            <Image src={client.src} alt={client.name} width={client.width} height={client.height} />
          </li>
        ))}
      </ul>
      <hr className={`${s.rule} ${s.clientsRule}`} />
    </section>
  );
}

/** Periwinkle footer: email call-out and the black bar. */
export function Footer() {
  return (
    <footer className={s.footer}>
      <p className={s.email}>
        Get in touch at
        <br />
        <a href={MAILTO}>
          <em>{EMAIL}</em>
        </a>
      </p>
      <div className={s.footerBar}>
        <span>© {new Date().getFullYear()} Starling</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
