import { aboutColumns, aboutRoles, aboutTitle, playgroundIntro } from "./data";
import s from "./starling.module.css";

export function AboutPage() {
  return (
    <section className={`${s.beigePage} ${s.pageTop}`}>
      <h1 className={s.display}>{aboutTitle}</h1>
      <div className={s.aboutGrid}>
        <div>
          <p className={s.aboutName}>Starling</p>
          <p className={`${s.small} ${s.aboutRoles}`}>
            {aboutRoles[0]}
            <br />
            {aboutRoles[1]}
          </p>
        </div>
        {aboutColumns.map((column) => (
          <div key={column.title} className={`${s.small} ${s.aboutColumn}`}>
            <h2 className={s.small}>{column.title}</h2>
            {column.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className={s.small}>
                {p}
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function PlaygroundPage() {
  return (
    <section className={`${s.beigePage} ${s.pageTop}`}>
      <h1 className={s.display}>{aboutTitle}</h1>
      <p className={`${s.small} ${s.playgroundIntro}`}>{playgroundIntro}</p>
    </section>
  );
}

/** Not in the design yet: same layout as Playground. */
export function BlogsPage() {
  return (
    <section className={`${s.beigePage} ${s.pageTop}`}>
      <h1 className={s.display}>Blogs</h1>
      <p className={`${s.small} ${s.playgroundIntro}`}>Coming soon.</p>
    </section>
  );
}
