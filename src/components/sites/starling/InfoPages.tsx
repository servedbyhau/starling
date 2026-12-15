import type { AboutPage as AboutData, PlaygroundPage as PlaygroundData } from "@/lib/content";

import { Blocks } from "./Blocks";
import s from "./starling.module.css";

export function AboutPage({ about }: { about: AboutData }) {
  return (
    <section className={`${s.beigePage} ${s.pageTop}`}>
      <h1 className={s.display}>{about.title}</h1>
      <div className={s.aboutGrid}>
        <div>
          <p className={s.aboutName}>{about.name}</p>
          <p className={`${s.small} ${s.aboutRoles}`}>
            {about.roles.map((role, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {role}
              </span>
            ))}
          </p>
        </div>
        {about.columns.map((column, i) => (
          <div key={i} className={`${s.small} ${s.aboutColumn}`}>
            {column.title && <h2 className={s.small}>{column.title}</h2>}
            {column.paragraphs.map((p, j) => (
              <p key={j} className={s.small}>
                {p}
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function PlaygroundPage({ page }: { page: PlaygroundData }) {
  return (
    <section className={`${s.beigePage} ${s.pageTop}`}>
      <h1 className={s.display}>{page.title}</h1>
      {page.intro && <p className={`${s.small} ${s.playgroundIntro}`}>{page.intro}</p>}
      {page.items.length > 0 && (
        <Blocks blocks={[{ key: "playground", type: "gallery", layout: "grid", columns: 3, items: page.items }]} />
      )}
    </section>
  );
}

/** Kept in the menu but empty for now (decision D7). Same layout as Playground. */
export function BlogsPage() {
  return (
    <section className={`${s.beigePage} ${s.pageTop}`}>
      <h1 className={s.display}>Blogs</h1>
      <p className={`${s.small} ${s.playgroundIntro}`}>Coming soon.</p>
    </section>
  );
}
