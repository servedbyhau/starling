import type { Metadata } from "next";

import { AboutPage } from "@/components/sites/starling/InfoPages";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return <AboutPage />;
}
