"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

declare global {
  interface Window {
    /** The smooth scroller, for other parts of the site that scroll the page (HomeLink, ScrollOnNavigate) */
    __lenis?: Lenis;
  }
}

/**
 * Smooth scrolling for the whole site (Lenis): wheel and trackpad scrolling
 * glide instead of stepping. Off with reduced motion. Links to a section of the
 * page you're already on (/#contact from the home page) glide there too, below
 * the sticky header.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: false });
    window.__lenis = lenis;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[href*='#']");
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      // handled here, so the router doesn't jump there instantly
      e.preventDefault();
      // land with the section just below the sticky header (the page's scroll-padding-top)
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      lenis.scrollTo(el.getBoundingClientRect().top + window.scrollY - pad);
      history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("click", onClick, true);
      lenis.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  return null;
}
