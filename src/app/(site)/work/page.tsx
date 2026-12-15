import type { Metadata } from "next";
import { Suspense } from "react";

import { WorksSection } from "@/components/sites/starling/sections";
import s from "@/components/sites/starling/starling.module.css";
import { WorkFilter, WorkFilterFallback } from "@/components/sites/starling/WorkFilter";
import { getCategories, getProjects } from "@/lib/content";

export const metadata: Metadata = { title: "Work" };

export default async function Page() {
  const [works, categories] = await Promise.all([getProjects(), getCategories()]);
  const filter =
    categories.length > 1 ? (
      <Suspense fallback={<WorkFilterFallback categories={categories} />}>
        <WorkFilter categories={categories} />
      </Suspense>
    ) : null;
  return <WorksSection title="Work" works={works} headingLevel="h1" className={s.pageTop} filter={filter} />;
}
