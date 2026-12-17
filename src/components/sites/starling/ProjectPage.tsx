import Link from "next/link";

import type { Project } from "@/lib/content";

import { Blocks } from "./Blocks";
import { MediaFill } from "./Media";
import s from "./starling.module.css";

function Meta({ label, values }: { label: string; values: string[] }) {
  return (
    <div>
      <h2 className={s.metaLabel}>{label}</h2>
      <ul className={s.metaValue}>
        {values.map((v, i) => (
          <li key={i}>{v}</li>
        ))}
      </ul>
    </div>
  );
}

/** ← Back to the Work page and Next → to the following project. */
function CaseNav({ next, top = false }: { next: Project["next"]; top?: boolean }) {
  return (
    <nav className={top ? s.caseNav : `${s.caseNav} ${s.caseNavBottom}`} aria-label="Projects">
      <Link href="/work">← Back</Link>
      {!top && <a href="#top">Back to Top ↑</a>}
      {next ? <Link href={`/work/${next.slug}`}>Next →</Link> : <span />}
    </nav>
  );
}

/** A project page: fixed header part (title, hero, facts, challenge, solution), then the owner's blocks. */
/** `editable`: shown in the admin preview, where blocks can be dragged on the page. */
export function ProjectPage({ project, editable }: { project: Project; editable?: boolean }) {
  const meta = [
    {
      label: "Team",
      values: project.team.map((m) => (m.role ? `${m.name} — ${m.role}` : m.name)),
    },
    { label: "Client", values: project.client ? [project.client] : [] },
    { label: "Industry", values: project.industry },
    { label: "Service", values: project.service },
  ].filter((m) => m.values.length > 0);

  const story = [
    { label: "Challenge", text: project.challenge },
    { label: "Solution", text: project.solution },
  ].filter((b): b is { label: string; text: string } => Boolean(b.text));

  return (
    <article className={s.caseStudy}>
      <CaseNav next={project.next} top />
      <h1 className={s.caseTitle}>
        {project.title}
        {project.subtitle && <span>{project.subtitle}</span>}
      </h1>

      <div className={s.caseHero}>
        <MediaFill media={project.hero} sizes="(max-width: 700px) 100vw, 96vw" priority />
      </div>

      {meta.length > 0 && (
        <div className={s.caseMeta}>
          {meta.map((m) => (
            <Meta key={m.label} label={m.label} values={m.values} />
          ))}
        </div>
      )}

      {story.length > 0 && (
        <div className={s.caseText}>
          {story.map((b) => (
            <section key={b.label} className={s.caseBlock}>
              <h2 className={s.metaLabel}>{b.label}</h2>
              {b.text.split(/\n\s*\n/).map((p, i) => (
                <p key={i}>{p.trim()}</p>
              ))}
            </section>
          ))}
        </div>
      )}

      <Blocks blocks={project.blocks} editProject={editable ? project.id : undefined} />
      <CaseNav next={project.next} />
    </article>
  );
}
