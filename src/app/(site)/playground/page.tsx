import type { Metadata } from "next";

import { PlaygroundPage } from "@/components/sites/starling/InfoPages";

export const metadata: Metadata = { title: "Playground" };

export default function Page() {
  return <PlaygroundPage />;
}
