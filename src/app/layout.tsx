import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";

import { siteUrl } from "@/lib/site-url";

import "./globals.css";

/*
 * The design uses PP Mori (text) and PP Neue Montreal Bold (logo), both commercial fonts.
 * Hanken Grotesk stands in for them; to use the licensed fonts, swap this for next/font/local.
 */
const mori = Hanken_Grotesk({
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
  variable: "--font-mori",
  display: "swap",
});

/**
 * Fallback title only: the public pages take theirs from the admin settings. metadataBase turns
 * relative links in metadata (canonical, share images) into full addresses on the real domain.
 */
export const metadata: Metadata = { title: "Starling", metadataBase: siteUrl };

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#7894f8",
};

/** Shared by the public site and the admin (Sanity Studio at /admin). */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={mori.variable}>
      {/* Browser extensions (e.g. Grammarly) add attributes to <body> before React loads. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
