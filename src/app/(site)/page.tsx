import type { Metadata } from "next";

import { HomePage } from "@/components/sites/starling/HomePage";
import { getHomePage, getSettings } from "@/lib/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Page() {
  const [home, settings] = await Promise.all([getHomePage(), getSettings()]);
  return <HomePage home={home} settings={settings} />;
}
