"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Scroll position when moving between pages. Next.js keeps recently seen pages
 * alive in the background and can bring the new page in at the old scroll
 * height (the projects page opening halfway down, say), so this sets it:
 *  - following a link: the new page starts at the top
 *  - a link to a section (/#contact): left to Next.js, which goes to that section
 *  - the browser's back and forward buttons: back to where you were on that page
 */
export default function ScrollOnNavigate() {
  const pathname = usePathname();
  // the page the effect last saw: it acts only when this changes (so the page a visit
  // starts on, or is reloaded on, keeps its own scroll, layout.tsx)
  const shown = useRef(pathname);
  /** Set by the back or forward button: where to put the page it brings back */
  const popTarget = useRef<number | null>(null);
  /** Where each page was last scrolled to, for back and forward */
  const positions = useRef(new Map<string, number>());

  useEffect(() => {
    // read at the moment the button is pressed, before anything scrolls
    const onPop = () => (popTarget.current = positions.current.get(window.location.pathname) ?? 0);
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => positions.current.set(window.location.pathname, window.scrollY));
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (pathname === shown.current) return;
    shown.current = pathname;
    const back = popTarget.current !== null;
    const target = popTarget.current ?? 0;
    popTarget.current = null;
    // decide a moment later: when this runs the address may not show the #section yet
    const place = () => {
      if (!back && window.location.hash) return;
      if (window.__lenis) window.__lenis.scrollTo(target, { immediate: true, force: true });
      else window.scrollTo({ top: target, behavior: "instant" });
    };
    requestAnimationFrame(place);
    // and once more after Next.js has settled its own scrolling
    window.setTimeout(place, 60);
  }, [pathname]);

  return null;
}
