import { Analytics } from "@vercel/analytics/next";
import { draftMode } from "next/headers";

import { getSettings, SanityLive } from "@/lib/content";

import { Header } from "./Header";
import { PreviewTools } from "./PreviewTools";
import { Footer } from "./sections";
import s from "./starling.module.css";

/** Header, page and footer around every public page (and the 404 page). */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const [settings, { isEnabled: preview }] = await Promise.all([getSettings(), draftMode()]);
  return (
    <>
      <div className={s.site} id="top">
        <Header siteName={settings.siteName} email={settings.email} menu={settings.menu} />
        <main className={s.main}>{children}</main>
        <Footer siteName={settings.siteName} email={settings.email} socials={settings.socials} />
      </div>
      <SanityLive />
      {/* Visitor counts (Vercel Web Analytics, no cookies). Off while editing in the admin preview. */}
      {preview ? <PreviewTools /> : <Analytics />}
    </>
  );
}
