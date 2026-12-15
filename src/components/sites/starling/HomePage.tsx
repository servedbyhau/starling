import Link from "next/link";

import type { HomePage as HomeData, Settings } from "@/lib/content";

import { Clock } from "./Clock";
import { MediaFill } from "./Media";
import { CallToAction, SelectedClients, WorksSection } from "./sections";
import s from "./starling.module.css";

export function HomePage({ home, settings }: { home: HomeData; settings: Settings }) {
  return (
    <>
      <section className={`${s.hero} ${s.pageTop}`}>
        <h1 className={s.display}>{home.heroTitle}</h1>
        <div className={s.info}>
          <div>
            {settings.location && <p className={s.label}>{settings.location}</p>}
            <Clock timeZone={settings.timeZone} className={s.clock} />
          </div>
          <div>
            <p className={s.label}>Motto</p>
            <ul className={`${s.infoList} ${s.motto}`}>
              {home.motto.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className={s.label}>
              {home.roles.map((role, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {role}
                </span>
              ))}
            </p>
            <ul className={`${s.infoList} ${s.services}`}>
              {home.services.map((service, i) => (
                <li key={i}>
                  <Link href="/work">{service} ↗</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <hr className={`${s.rule} ${s.heroRule}`} />
      </section>

      {home.showreel && (
        <section className={s.showreel} aria-label="Showreel">
          <div className={s.showreelMedia}>
            <MediaFill media={home.showreel} sizes="100vw" />
          </div>
        </section>
      )}

      <WorksSection title="Selected Works" works={home.works} />
      <CallToAction lines={home.ctaLines} button={home.ctaButton} email={settings.email} />
      <SelectedClients clients={home.clients} />
    </>
  );
}
