import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PlaygroundPage } from "@/components/sites/starling/InfoPages";
import { getPlaygroundPage, getSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Playground", alternates: { canonical: "/playground" } };

export default async function Page() {
  const [page, { menu }] = await Promise.all([getPlaygroundPage(), getSettings()]);
  // Switched off in the admin (Cài đặt chung → Menu trên site).
  if (!menu.playground) notFound();
  return <PlaygroundPage page={page} />;
}
