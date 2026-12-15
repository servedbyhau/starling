import Link from "next/link";

import s from "./starling.module.css";

export function NotFoundContent() {
  return (
    <section className={s.lightPage}>
      <h1 className={s.display}>Page not found.</h1>
      <p className={s.intro}>
        <Link href="/">Back to home ↗</Link>
      </p>
    </section>
  );
}
