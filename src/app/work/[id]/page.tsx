import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SectionTitle from "@/components/sections/SectionTitle";
import ScrollTop from "@/components/ScrollTop";
import { ArrowUpRight, GitHub } from "@/components/icons";
import { projects, site } from "@/lib/content";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/work/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = projects.find((x) => x.id === id);
  if (!p) return {};
  return { title: `${p.name} · ${site.name}`, description: p.tagline };
}

const button =
  "inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-line-strong hover:bg-surface";
/** The main link (the live site): filled, so it stands out */
const primary =
  "inline-flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-bg transition-opacity hover:opacity-85";

/**
 * The header and footer render straight away; the case study itself reads the
 * URL, so it sits inside Suspense (all five are prerendered anyway, so the
 * fallback never shows in practice and navigation stays instant).
 */
export default function CaseStudyPage({ params }: PageProps<"/work/[id]">) {
  return (
    <>
      <Suspense fallback={<main className="column min-h-screen" />}>
        <CaseStudy params={params} />
      </Suspense>
      <footer className="column border-t border-line py-8 text-xs text-muted">
        <p>© 2026 {site.name}. Built with Next.js.</p>
      </footer>
    </>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/work/[id]">["params"] }) {
  const { id } = await params;
  const index = projects.findIndex((p) => p.id === id);
  if (index === -1) notFound();
  const p = projects[index];
  const cs = p.caseStudy;
  const next = projects[(index + 1) % projects.length];

  return (
    <main className="column pb-16 pt-6">
      <ScrollTop key={p.id} />
      {/* the intro (intro-script.ts) draws each [data-sheet] block in turn */}
      <div data-sheet="project">
        <Link href="/work" className="text-sm text-muted transition-colors hover:text-ink">
          ← All projects
        </Link>

        {/* Title and tagline on the left; the links on the right of the same row */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] sm:text-[2.5rem]">{p.name}</h1>
              {p.badge && (
                <span className="rounded border border-line px-1.5 py-0.5 font-pixel text-xs uppercase tracking-wider text-accent">
                  {p.badge}
                </span>
              )}
            </div>
            <p className="mt-2 text-lg text-ink/90">{p.tagline}</p>
          </div>

          {(p.live || p.repo) && (
            <div className="flex shrink-0 flex-wrap gap-2 sm:pt-1.5">
              {p.live && (
                <a href={p.live} target="_blank" rel="noreferrer" className={primary}>
                  Visit the site <ArrowUpRight className="size-4" />
                </a>
              )}
              {p.repo && (
                <a href={p.repo} target="_blank" rel="noreferrer" className={button}>
                  <GitHub className="size-4" /> Source code
                </a>
              )}
            </div>
          )}
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:max-w-md">
          <div>
            <dt className="text-xs uppercase tracking-wider text-muted">Role</dt>
            <dd className="mt-1">{cs.role}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-muted">Status</dt>
            <dd className="mt-1">{cs.status}</dd>
          </div>
        </dl>
      </div>

      {p.image && (
        <div
          data-sheet="screenshot"
          data-sheet-kind="image"
          className="relative mt-8 aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-surface-2"
        >
          <Image
            src={p.image}
            alt={`Screenshot of ${p.name}`}
            fill
            preload
            sizes="(min-width: 48rem) 55rem, 100vw"
            className="object-cover object-top"
          />
        </div>
      )}

      <section data-sheet="brief" aria-labelledby="brief" className="mt-12">
        <SectionTitle id="brief">The brief</SectionTitle>
        <p className="glass-in mt-4 leading-relaxed text-ink/85">{cs.brief}</p>
      </section>

      <section data-sheet="built" aria-labelledby="built" className="mt-12">
        <SectionTitle id="built">What I built</SectionTitle>
        <ul className="glass-in mt-4 space-y-2 leading-relaxed text-ink/85">
          {cs.built.map((b) => (
            <li
              key={b}
              className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:size-1 before:bg-accent"
            >
              {b}
            </li>
          ))}
        </ul>
      </section>

      {cs.hard.length > 0 && (
        <section data-sheet="hard" aria-labelledby="hard" className="mt-12">
          <SectionTitle id="hard">The hard parts</SectionTitle>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {cs.hard.map((h) => (
              <article key={h.title} className="glass-in rounded-xl border border-line bg-surface p-5">
                <h3 className="font-semibold">{h.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{h.text}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section data-sheet="built-with" aria-labelledby="built-with" className="mt-12">
        <SectionTitle id="built-with">Built with</SectionTitle>
        <ul className="glass-in mt-4 flex flex-wrap gap-2">
          {p.stack.map((s) => (
            <li
              key={s}
              className="rounded-md border border-line bg-surface px-2.5 py-1.5 font-mono text-[0.8125rem] text-ink/85"
            >
              {s}
            </li>
          ))}
        </ul>
      </section>

      <Link
        href={`/work/${next.id}`}
        className="group mt-16 flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line-strong"
      >
        <span>
          <span className="block text-xs uppercase tracking-wider text-muted">Next project</span>
          <span className="mt-1 block text-xl font-semibold">{next.name}</span>
        </span>
        <span
          aria-hidden="true"
          className="text-2xl text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent"
        >
          →
        </span>
      </Link>
    </main>
  );
}
