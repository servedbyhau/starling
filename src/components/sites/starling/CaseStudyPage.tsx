import Image from "next/image";
import Link from "next/link";

import { getWork, workHref, type CaseStudy } from "./data";
import s from "./starling.module.css";

function Meta({ label, values }: { label: string; values: string[] }) {
  return (
    <div>
      <h2 className={s.metaLabel}>{label}</h2>
      <ul className={s.metaValue}>
        {values.map((v) => (
          <li key={v}>{v}</li>
        ))}
      </ul>
    </div>
  );
}

export function CaseStudyPage({ study }: { study: CaseStudy }) {
  const next = getWork(study.next);
  const nextHref = (next && workHref(next)) ?? "/work";

  return (
    <>
      <article className={`${s.caseStudy} ${s.pageTop}`}>
        <h1 className={s.caseTitle}>
          {study.title}
          <span>{study.subtitle}</span>
        </h1>

        <div className={s.caseHero}>
          <Image src={study.hero} alt={`${study.title} — key visual`} fill priority sizes="96vw" className="object-cover" />
        </div>

        <div className={s.caseMeta}>
          <Meta label="Client" values={[study.client]} />
          <Meta label="Industry" values={study.industry} />
          <Meta label="Service" values={study.service} />
        </div>

        <div className={s.caseText}>
          <section className={s.caseBlock}>
            <h2 className={s.metaLabel}>Challenge</h2>
            <p>{study.challenge}</p>
          </section>
          <section className={s.caseBlock}>
            <h2 className={s.metaLabel}>Solution</h2>
            <p>{study.solution}</p>
          </section>
        </div>

        <div className={s.pair}>
          {study.pair.map((src, i) => (
            <div key={src} className={s.caseImage}>
              <Image src={src} alt={`${study.title} — detail ${i + 1}`} fill sizes="(max-width: 767px) 100vw, 47vw" className="object-cover" />
            </div>
          ))}
        </div>

        <div className={s.gallery}>
          {study.gallery.map((src, i) => (
            <div key={src} className={s.caseImage}>
              <Image src={src} alt={`${study.title} — frame ${i + 1}`} fill sizes="96vw" className="object-cover" />
            </div>
          ))}
        </div>
      </article>

      <section className={s.next}>
        <p className={s.label}>Next project</p>
        <Link href={nextHref} className={s.nextLink}>
          {next?.title ?? "All works"} ↗
        </Link>
      </section>
    </>
  );
}
