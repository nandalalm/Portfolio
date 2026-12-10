"use client";

import { useEffect } from "react";

/**
 * Starts a case study at the top. Next.js already does this when arriving from
 * the home page, but not when only the [id] changes (case study → next case
 * study). Rendered with key={id}, so it runs once per project.
 */
const firstPage = typeof window === "undefined" ? "" : window.location.href;

export default function ScrollTop() {
  useEffect(() => {
    // the page the visit started on (or was reloaded on) keeps the browser's own scroll position
    if (window.location.href === firstPage) return;
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  return null;
}
