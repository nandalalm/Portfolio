import { experience } from "@/lib/content";
import { ArrowUpRight } from "../icons";
import SectionTitle from "./SectionTitle";

export default function Experience() {
  return (
    <section aria-labelledby="experience" className="column mt-10">
      <SectionTitle id="experience">Experience</SectionTitle>
      <div data-sheet="experience" className="-mx-3 mt-4 rounded-xl px-3 py-2">
        <ol className="border-l border-line">
          {experience.map((e, i) => (
            <li key={e.title} className="glass-in relative pb-9 pl-6 last:pb-0">
              <span
                aria-hidden="true"
                className={`absolute -left-[5px] top-1.5 size-[9px] border border-bg ${i === 0 ? "bg-accent" : "bg-line-strong"}`}
              />
              <p className="font-mono text-xs text-muted">{e.when}</p>
              <h3 className="mt-1.5 font-semibold">{e.title}</h3>
              <p className="text-sm text-muted">
                {e.href ? (
                  <a
                    href={e.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-ink/85 underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                  >
                    {e.org}
                    <ArrowUpRight className="size-3.5" />
                  </a>
                ) : (
                  e.org
                )}
                {e.links?.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-3 inline-flex items-center gap-0.5 text-ink/85 underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                  >
                    {l.label}
                    <ArrowUpRight className="size-3.5" />
                  </a>
                ))}
              </p>
              <ul className="mt-3 space-y-1.5 text-[0.9375rem] leading-relaxed text-ink/80">
                {e.points.map((p) => (
                  <li key={p} className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:size-1 before:bg-muted">
                    {p}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
