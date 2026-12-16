import type { Metadata } from "next";

import { AboutPage } from "@/components/sites/starling/InfoPages";
import { getAboutPage } from "@/lib/content";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };

export default async function Page() {
  return <AboutPage about={await getAboutPage()} />;
}
