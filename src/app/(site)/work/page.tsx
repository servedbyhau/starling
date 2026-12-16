import type { Metadata } from "next";
import { Suspense } from "react";

import { WorksSection } from "@/components/sites/starling/sections";
import s from "@/components/sites/starling/starling.module.css";
import { WorkFilter, WorkFilterFallback } from "@/components/sites/starling/WorkFilter";
import { getCategories, getHomePage, getProjects } from "@/lib/content";

/** Filtered views (?category=…) point search engines back to the full list. */
export const metadata: Metadata = { title: "Work", alternates: { canonical: "/work" } };

export default async function Page() {
  const [works, categories, home] = await Promise.all([getProjects(), getCategories(), getHomePage()]);
  const filter =
    categories.length > 1 ? (
      <Suspense fallback={<WorkFilterFallback categories={categories} />}>
        <WorkFilter categories={categories} />
      </Suspense>
    ) : null;
  return (
    <div className={`${s.workPage} ${s.pageTop}`}>
      {/* The same headline as Home, then every project. */}
      <h1 className={s.display}>{home.heroTitle}</h1>
      <WorksSection title="All Works" works={works} cardHeadingLevel="h3" priority filter={filter} />
    </div>
  );
}
