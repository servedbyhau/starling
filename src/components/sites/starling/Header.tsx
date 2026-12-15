"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { mailto } from "./mailto";
import s from "./starling.module.css";

/** The menu is part of the fixed layout; only the email comes from the admin. */
const navItems = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Playground", href: "/playground" },
  { label: "Blogs", href: "/blogs" },
];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Fixed dark pill: logo, page links and the Contact button. On phones the links move into a dropdown. */
export function Header({ siteName, email }: { siteName: string; email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const pillRef = useRef<HTMLDivElement>(null);

  // Close the menu when the route changes.
  if (open && openedAt !== pathname) setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!pillRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  const links = navItems.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      className={s.navLink}
      aria-current={isActive(pathname, item.href) ? "page" : undefined}
      onClick={() => setOpen(false)}
    >
      {item.label}
    </Link>
  ));

  return (
    <header className={s.header}>
      <div className={s.pill} ref={pillRef}>
        <Link href="/" className={s.logo} aria-label={`${siteName} — home`}>
          {siteName}
        </Link>
        <nav className={s.nav} aria-label="Main">
          {links}
          <a href={mailto(email)} className={s.contactButton}>
            Contact
          </a>
        </nav>
        <button
          type="button"
          className={s.menuButton}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => {
            setOpenedAt(pathname);
            setOpen((v) => !v);
          }}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-menu" className={s.menuPanel} aria-label="Main" hidden={!open}>
          {links}
          <a href={mailto(email)} className={s.contactButton}>
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}
