import type { Metadata } from "next";

import { works } from "@/components/sites/starling/data";
import { WorksSection } from "@/components/sites/starling/sections";
import s from "@/components/sites/starling/starling.module.css";

export const metadata: Metadata = { title: "Work" };

export default function Page() {
  return <WorksSection title="Work" works={works} headingLevel="h1" className={s.pageTop} />;
}
