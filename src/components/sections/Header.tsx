"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import HomeLink from "../HomeLink";
import { Close, MenuIcon } from "../icons";
import ThemeToggle from "../ThemeToggle";

/** `section`: the home page section the link stands for (for the underline while scrolling) */
const links = [
  { href: "/work", label: "Projects", section: "projects" },
  { href: "/#experience", label: "Experience", section: "experience" },
  { href: "/playground", label: "Playground", section: null },
  { href: "/#contact", label: "Contact", section: "contact" },
];

/**
 * Sticky top bar, rendered once in the root layout. Section links go to "/#section",
 * which works from any page; Projects (every project) and the Playground are
 * pages of their own.
 *
 * At the very top it's a flat, full-width bar. Once the page is scrolled it
 * turns into a floating, frosted bar the width of the content column, and back
 * again at the top (the change is CSS; see .site-header in globals.css).
 *
 * On small screens the links move into a menu: a button beside the theme toggle
 * opens a dropdown under the bar (closed again by a link, Escape, a tap outside,
 * or moving to another page).
 *
 * A thin accent underline marks where you are: the Projects or Playground page,
 * or on the home page the section on screen. It slides from link to link.
 *
 * Living in the layout (not the page) matters: Next.js scrolls to the top on
 * navigation only when the new page's first element is off screen, and a
 * sticky header as that first element never is.
 */
export default function Header() {
  const pathname = usePathname();
  const [floating, setFloating] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);

  // the small-screen menu closes on moving to another page (checked as it renders),
  // on Escape, or on a tap outside it
  const [menuPage, setMenuPage] = useState(pathname);
  if (menuPage !== pathname) {
    setMenuPage(pathname);
    setMenuOpen(false);
  }
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [menuOpen]);

  // floating once scrolled; on the home page, which section is on screen
  useEffect(() => {
    let frame = 0;
    let settle = 0;
    const check = () => {
      setFloating(window.scrollY > 8);
      if (pathname !== "/") return setSection(null);
      const line = window.innerHeight * 0.35;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current: string | null = null;
      for (const l of links) {
        if (!l.section) continue;
        const box = document.getElementById(l.section)?.closest("section")?.getBoundingClientRect();
        if (box && box.top <= line && box.bottom > line) current = l.section;
      }
      // the last section may never reach the line: at the very bottom it's the one on screen
      if (atBottom && document.getElementById("contact")) current = "contact";
      setSection(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(check);
      // and once more when the scrolling stops, for the final position
      clearTimeout(settle);
      settle = window.setTimeout(check, 150);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const active = pathname.startsWith("/work")
    ? "/work"
    : pathname.startsWith("/playground")
      ? "/playground"
      : (links.find((l) => l.section && l.section === section)?.href ?? null);

  // the underline: one bar under the active link, sliding between links
  const list = useRef<HTMLUListElement>(null);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const a = active ? list.current?.querySelector<HTMLElement>(`a[href="${active}"]`) : null;
      setBar(a ? { left: a.offsetLeft + 10, width: a.offsetWidth - 20 } : null);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  return (
    <header
      ref={header}
      data-sheet="nav"
      data-floating={floating ? "" : undefined}
      className="site-header sticky top-0 z-40 h-14"
    >
      <div className="site-header-bar relative mx-auto h-14">
        <div className="column flex h-14 items-center justify-between gap-4">
          <HomeLink className="font-pixel text-lg tracking-wide text-ink">
            nandalal<span className="text-accent">.</span>
          </HomeLink>
          <nav aria-label="Sections" className="flex items-center gap-1 sm:gap-2">
            <ul ref={list} className="relative hidden items-center gap-1 sm:flex">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active === l.href ? (l.section && pathname === "/" ? "location" : "page") : undefined}
                    className={`rounded-md px-2.5 py-1.5 text-sm transition-colors hover:text-ink ${active === l.href ? "text-ink" : "text-muted"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <span
                aria-hidden="true"
                className="site-header-underline pointer-events-none absolute -bottom-1 h-0.5 rounded-full bg-accent"
                style={bar ? { left: bar.left, width: bar.width, opacity: 1 } : { opacity: 0 }}
              />
            </ul>
            <ThemeToggle />
            {/* small screens: the links are in a menu */}
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink sm:hidden"
            >
              {menuOpen ? <Close className="size-[1.05rem]" /> : <MenuIcon className="size-[1.05rem]" />}
            </button>
          </nav>
        </div>

        {/* the small-screen menu: a dropdown just under the bar */}
        <div
          id="site-menu"
          className={`absolute inset-x-3 top-[calc(100%+0.5rem)] rounded-2xl border border-line bg-surface p-2 shadow-lg transition-[opacity,transform,visibility] duration-200 sm:hidden ${
            menuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
          }`}
        >
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active === l.href ? (l.section && pathname === "/" ? "location" : "page") : undefined}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[0.9375rem] transition-colors hover:bg-surface-2 ${
                    active === l.href ? "text-ink" : "text-muted"
                  }`}
                >
                  <span aria-hidden="true" className={`size-1.5 rounded-full ${active === l.href ? "bg-accent" : "bg-transparent"}`} />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
