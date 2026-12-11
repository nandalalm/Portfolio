"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Set by a click on the logo from another page: once the home page shows, go to its top */
let toTopOnArrival = false;

/**
 * The logo: always to the hero at the top of the home page. Next.js keeps the
 * home page alive in the background and can bring it back at the old scroll
 * height (say, Contact, after scrolling down a case study), so on arrival this
 * puts it back at the top. On the home page itself it scrolls smoothly up.
 */
export default function HomeLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/" || !toTopOnArrival) return;
    toTopOnArrival = false;
    const top = () => (window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo({ top: 0, behavior: "instant" }));
    // after Next.js has settled its own scrolling
    top();
    requestAnimationFrame(() => requestAnimationFrame(top));
  }, [pathname]);

  return (
    <Link
      href="/"
      className={className}
      onClick={(e) => {
        if (pathname === "/") {
          e.preventDefault();
          if (window.location.hash) history.replaceState(history.state, "", "/");
          if (window.__lenis) window.__lenis.scrollTo(0);
          else window.scrollTo({ top: 0, behavior: "smooth" });
        } else toTopOnArrival = true;
      }}
    >
      {children}
    </Link>
  );
}
