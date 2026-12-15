import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";

import { getSettings, SanityLive } from "@/lib/content";

import { DraftModeBar } from "./DraftModeBar";
import { Header } from "./Header";
import { Footer } from "./sections";
import s from "./starling.module.css";

/** Header, page and footer around every public page (and the 404 page). */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const [settings, { isEnabled: preview }] = await Promise.all([getSettings(), draftMode()]);
  return (
    <>
      <div className={s.site} id="top">
        <Header siteName={settings.siteName} email={settings.email} />
        <main className={s.main}>{children}</main>
        <Footer siteName={settings.siteName} email={settings.email} socials={settings.socials} />
      </div>
      <SanityLive />
      {preview && (
        <>
          {/* Click-to-edit outlines and instant updates inside the admin's "Xem trực quan" tab. */}
          <VisualEditing />
          <DraftModeBar />
        </>
      )}
    </>
  );
}
