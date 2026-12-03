import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/content";
import { ArrowUpRight, GitHub } from "../icons";
import SectionTitle from "./SectionTitle";

const link =
  "inline-flex items-center gap-1 text-sm text-ink/85 underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink hover:decoration-accent";

export default function Projects() {
  return (
    <section aria-labelledby="projects" className="column mt-16">
      <SectionTitle id="projects">Projects</SectionTitle>
      <ul className="full-only mt-6 grid gap-4 sm:grid-cols-2">
        {projects.map((p) => (
          <li key={p.id} data-panel className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface">
            {/* The screenshot opens the case study too (one tab stop: the name is the real link) */}
            <Link
              href={`/work/${p.id}`}
              tabIndex={-1}
              aria-hidden="true"
              className="group/shot relative block aspect-[16/10] overflow-hidden border-b border-line bg-surface-2"
            >
              {p.image && (
                <Image
                  src={p.image}
                  alt={`Screenshot of ${p.name}`}
                  fill
                  sizes="(min-width: 48rem) 22rem, 100vw"
                  className="object-cover object-top transition-transform duration-500 group-hover/shot:scale-[1.03]"
                />
              )}
            </Link>
            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">
                  <Link href={`/work/${p.id}`} className="transition-colors hover:text-accent">
                    {p.name}
                  </Link>
                </h3>
                {p.badge && (
                  <span className="rounded border border-line px-1.5 py-0.5 font-pixel text-[0.6875rem] uppercase tracking-wider text-accent">
                    {p.badge}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[0.9375rem] font-medium text-ink/90">{p.tagline}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.description}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Built with">
                {p.stack.map((s) => (
                  <li key={s} className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted">
                    {s}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-4 pt-4">
                <Link href={`/work/${p.id}`} className={link}>
                  Case study <span aria-hidden="true">→</span>
                  <span className="sr-only">: {p.name}</span>
                </Link>
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer" className={link}>
                    Live <ArrowUpRight className="size-3.5" />
                    <span className="sr-only">: {p.name}</span>
                  </a>
                )}
                {p.repo && (
                  <a href={p.repo} target="_blank" rel="noreferrer" className={link}>
                    <GitHub className="size-3.5" /> Code
                    <span className="sr-only">: {p.name} on GitHub</span>
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Compact view: one line per project */}
      <ul className="compact-only mt-5 divide-y divide-line border-y border-line">
        {projects.map((p) => (
          <li key={p.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3">
            <Link href={`/work/${p.id}`} className="font-semibold transition-colors hover:text-accent">
              {p.name}
            </Link>
            <span className="text-sm text-muted">{p.tagline}</span>
            <span className="ml-auto flex gap-3">
              {p.live && (
                <a href={p.live} target="_blank" rel="noreferrer" className={link}>
                  Live <ArrowUpRight className="size-3.5" />
                  <span className="sr-only">: {p.name}</span>
                </a>
              )}
              {p.repo && (
                <a href={p.repo} target="_blank" rel="noreferrer" className={link}>
                  Code
                  <span className="sr-only">: {p.name} on GitHub</span>
                </a>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
