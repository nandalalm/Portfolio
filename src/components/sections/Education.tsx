import { education } from "@/lib/content";
import { ArrowUpRight } from "../icons";
import SectionTitle from "./SectionTitle";

/** A short list, not a timeline: degree, where, when (and a note like the CGPA) */
export default function Education() {
  return (
    <section aria-labelledby="education" className="column mt-10">
      <SectionTitle id="education">Education</SectionTitle>
      <ul data-sheet="education" className="-mx-3 mt-4 space-y-3 rounded-xl px-3 py-2">
        {education.map((ed) => (
          <li key={ed.title} className="glass-in flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <div>
              <h3 className="font-semibold">{ed.title}</h3>
              <p className="text-sm text-muted">
                {ed.org}
                {ed.note && <span className="text-ink/70"> · {ed.note}</span>}
                {ed.links?.map((l) => (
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
            </div>
            <p className="font-mono text-xs text-muted">{ed.when}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
