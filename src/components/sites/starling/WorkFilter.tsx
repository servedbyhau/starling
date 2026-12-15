"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { Category } from "@/lib/content";

import s from "./starling.module.css";

const SAFE_SLUG = /^[a-z0-9-]+$/;

function Chips({ categories, active, onSelect }: { categories: Category[]; active: string; onSelect?: (slug: string) => void }) {
  const chip = (slug: string, title: string) => (
    <li key={slug || "all"}>
      <button type="button" className={s.filter} aria-pressed={active === slug} onClick={() => onSelect?.(slug)}>
        {title}
      </button>
    </li>
  );
  return (
    <ul className={s.filterBar} aria-label="Filter by category">
      {chip("", "All")}
      {categories.map((c) => chip(c.slug, c.title))}
    </ul>
  );
}

/** Before the URL is known (static render): all projects, "All" selected. */
export function WorkFilterFallback({ categories }: { categories: Category[] }) {
  return <Chips categories={categories} active="" />;
}

/**
 * Category chips in a bar fixed at the bottom of the window. The choice lives in the URL (/work?category=branding) so it
 * can be shared; cards outside the category are hidden with CSS, the page stays static.
 */
export function WorkFilter({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const requested = useSearchParams().get("category") ?? "";
  const active = SAFE_SLUG.test(requested) && categories.some((c) => c.slug === requested) ? requested : "";

  const select = (slug: string) =>
    router.replace(slug ? `${pathname}?category=${slug}` : pathname, { scroll: false });

  return (
    <>
      <Chips categories={categories} active={active} onSelect={select} />
      {active && <style>{`[data-categories]:not([data-categories~="${active}"]) { display: none; }`}</style>}
    </>
  );
}
