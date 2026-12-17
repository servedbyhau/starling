import Link from "next/link";

import type { HomePage as HomeData, Settings } from "@/lib/content";

import { Clock } from "./Clock";
import { MediaFill } from "./Media";
import { CallToAction, SelectedClients, WorksSection } from "./sections";
import s from "./starling.module.css";

export function HomePage({ home, settings }: { home: HomeData; settings: Settings }) {
  return (
    <>
      {/* First screen: exactly one window tall, the four-column row resting on its bottom. */}
      <section className={s.hero}>
        <h1 className={s.display}>{home.heroTitle}</h1>
        <div className={s.stats}>
          <div>
            {settings.location && <p className={s.label}>{settings.location}</p>}
            <Clock timeZone={settings.timeZone} className={s.clock} />
          </div>
          {/* Second column left empty on purpose, as decided with the owner. */}
          <div aria-hidden="true" />
          <div>
            <p className={s.label}>Motto</p>
            <ul>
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
            <ul className={s.services}>
              {home.services.map((service, i) => (
                <li key={i}>
                  <Link href="/work">{service} ↗</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <hr className={s.rule} />
      </section>

      {home.showreel && (
        <section className={s.showreel} aria-label="Showreel">
          <div className={s.showreelMedia}>
            <MediaFill media={home.showreel} sizes="(max-width: 700px) 100vw, 76vw" playback="player" />
          </div>
        </section>
      )}

      <WorksSection title="Selected Works" works={home.works} moreLink />
      <SelectedClients clients={home.clients} />
      <CallToAction lines={home.ctaLines} button={home.ctaButton} email={settings.email} />
    </>
  );
}
