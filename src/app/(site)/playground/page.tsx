import type { Metadata } from "next";

import { PlaygroundPage } from "@/components/sites/starling/InfoPages";
import { getPlaygroundPage } from "@/lib/content";

export const metadata: Metadata = { title: "Playground", alternates: { canonical: "/playground" } };

export default async function Page() {
  return <PlaygroundPage page={await getPlaygroundPage()} />;
}
