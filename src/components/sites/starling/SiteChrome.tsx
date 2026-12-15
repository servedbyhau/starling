import { getSettings, SanityLive } from "@/lib/content";

import { Header } from "./Header";
import { Footer } from "./sections";
import s from "./starling.module.css";

/** Header, page and footer around every public page (and the 404 page). */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <div className={s.site} id="top">
        <Header siteName={settings.siteName} email={settings.email} />
        <main className={s.main}>{children}</main>
        <Footer siteName={settings.siteName} email={settings.email} socials={settings.socials} />
      </div>
      <SanityLive />
    </>
  );
}
