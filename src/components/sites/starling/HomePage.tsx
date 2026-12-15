import Image from "next/image";
import Link from "next/link";

import { Clock } from "./Clock";
import { ASSETS, heroTitle, location, motto, roles, services, timeZone, works } from "./data";
import { CallToAction, SelectedClients, WorksSection } from "./sections";
import s from "./starling.module.css";

export function HomePage() {
  return (
    <>
      <section className={`${s.hero} ${s.pageTop}`}>
        <h1 className={s.display}>{heroTitle}</h1>
        <div className={s.info}>
          <div>
            <p className={s.label}>{location}</p>
            <Clock timeZone={timeZone} className={s.clock} />
          </div>
          <div>
            <p className={s.label}>Motto</p>
            <ul className={`${s.infoList} ${s.motto}`}>
              {motto.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className={s.label}>
              {roles[0]}
              <br />
              {roles[1]}
            </p>
            <ul className={`${s.infoList} ${s.services}`}>
              {services.map((service) => (
                <li key={service}>
                  <Link href="/work">{service} ↗</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <hr className={`${s.rule} ${s.heroRule}`} />
      </section>

      <section className={s.showreel} aria-label="Showreel">
        <div className={s.showreelMedia}>
          <Image
            src={`${ASSETS}/showreel.webp`}
            alt="Showreel — a tablet floating above layered interface panels, labelled Automated pipelines and Proprietary AI"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </section>

      <WorksSection title="Selected Works" works={works} />
      <CallToAction />
      <SelectedClients />
    </>
  );
}
