import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";

import { Header } from "@/components/sites/starling/Header";
import { Footer } from "@/components/sites/starling/sections";
import s from "@/components/sites/starling/starling.module.css";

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

export const metadata: Metadata = {
  title: {
    default: "Starling — Illustrator, Motion & Graphic Designer",
    template: "%s — Starling",
  },
  description:
    "Starling turns concept ideas into visual experiences through illustration, motion, and graphic design. Based in Ho Chi Minh City, Vietnam.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#7894f8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={mori.variable}>
      <body>
        <div className={s.site} id="top">
          <Header />
          <main className={s.main}>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
