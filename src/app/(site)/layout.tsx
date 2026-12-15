import type { Metadata } from "next";

import { Header } from "@/components/sites/starling/Header";
import { Footer } from "@/components/sites/starling/sections";
import s from "@/components/sites/starling/starling.module.css";
import { getSettings, SanityLive } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { siteName, seo } = await getSettings();
  return {
    title: { default: `${siteName} — Illustrator, Motion & Graphic Designer`, template: `%s — ${siteName}` },
    description: seo.description,
    openGraph: {
      siteName,
      images: seo.image ? [{ url: seo.image.url, width: seo.image.width, height: seo.image.height }] : undefined,
    },
  };
}

/** Public pages: fixed header, page content and the footer. Content refreshes live on Publish. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <>
      <div className={s.site} id="top">
        <Header siteName={settings.siteName} email={settings.email} />
        <main className={s.main}>{children}</main>
        <Footer siteName={settings.siteName} email={settings.email} />
      </div>
      <SanityLive />
    </>
  );
}
