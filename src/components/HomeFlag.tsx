"use client";

import { useEffect } from "react";

/**
 * Marks <html data-home> while the home page is mounted, so the header (which
 * lives in the layout) can show home-only controls without reading the URL.
 */
export default function HomeFlag() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.home = "";
    return () => {
      delete root.dataset.home;
    };
  }, []);
  return null;
}
