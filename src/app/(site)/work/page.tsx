import type { Metadata } from "next";

import { WorksSection } from "@/components/sites/starling/sections";
import s from "@/components/sites/starling/starling.module.css";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = { title: "Work" };

export default async function Page() {
  const works = await getProjects();
  return <WorksSection title="Work" works={works} headingLevel="h1" className={s.pageTop} />;
}
