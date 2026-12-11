"use client";

import dynamic from "next/dynamic";

/**
 * The street's people, animals and sounds, loaded after the page is up instead
 * of being part of its first HTML. It is a large SVG with a lot of script, and
 * its characters stay hidden until the street pictures are in anyway, so the
 * page paints sooner and nothing visible changes. It still waits for the intro
 * (StreetLife.tsx checks window.__introDone).
 */
const StreetLife = dynamic(() => import("./StreetLife"), { ssr: false });

export default function StreetLifeLazy() {
  return <StreetLife />;
}
