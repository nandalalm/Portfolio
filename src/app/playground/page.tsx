import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SectionTitle from "@/components/sections/SectionTitle";
import { GitHub, Globe } from "@/components/icons";
import { playground, site } from "@/lib/content";

export const metadata: Metadata = {
  title: `Playground · ${site.name}`,
  description: "Small things I built just for fun.",
};

const icon = "grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink";

/** Small things built for fun: compact cards with a screenshot, a line about each, and links */
export default function PlaygroundPage() {
  return (
    <>
      <main className="column pb-16 pt-6">
        <div data-sheet="playground">
          <Link href="/" className="text-sm text-muted transition-colors hover:text-ink">
            ← Home
          </Link>
          <div className="mt-6">
            <SectionTitle id="playground">Playground</SectionTitle>
          </div>
          <p className="mt-2 text-muted">Small things I built just for fun.</p>
        </div>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {playground.map((p) => (
            <li
              key={p.id}
              data-sheet="toy"
              className="glass-in group/card relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-line-strong"
            >
              <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-surface-2">
                {p.image ? (
                  <Image
                    src={p.image}
                    alt={`Screenshot of ${p.name}`}
                    fill
                    sizes="(min-width: 48rem) 27rem, 100vw"
                    className="object-cover object-top transition-transform duration-500 group-hover/card:scale-[1.03]"
                  />
                ) : (
                  <div aria-hidden="true" className="grid size-full place-items-center font-pixel text-lg text-muted">
                    {p.name}
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-semibold">
                  {/* the whole card opens the live site in a new tab; the icons sit above this link */}
                  {p.live ? (
                    <a
                      href={p.live}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover/card:text-accent"
                    >
                      {p.name}
                    </a>
                  ) : (
                    p.name
                  )}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.blurb}</p>
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3">
                  <ul className="relative z-10 flex min-w-0 flex-wrap gap-1.5" aria-label="Built with">
                    {p.stack.map((s) => (
                      <li key={s} className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <div className="relative z-10 flex shrink-0 items-center">
                    {p.live && (
                      <a href={p.live} target="_blank" rel="noreferrer" className={icon} aria-label={`${p.name}: live site`}>
                        <Globe className="size-[1.125rem]" />
                      </a>
                    )}
                    {p.repo && (
                      <a href={p.repo} target="_blank" rel="noreferrer" className={icon} aria-label={`${p.name} on GitHub`}>
                        <GitHub className="size-[1.125rem]" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </main>
      <footer className="column border-t border-line py-8 text-xs text-muted">
        <p>© 2026 {site.name}. Built with Next.js.</p>
      </footer>
    </>
  );
}
