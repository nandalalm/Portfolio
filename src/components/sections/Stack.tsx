import { stack } from "@/lib/content";
import { TechIcon } from "../TechIcon";
import SectionTitle from "./SectionTitle";

export default function Stack() {
  return (
    <section aria-labelledby="stack" className="column mt-16">
      <SectionTitle id="stack">Stack</SectionTitle>
      <div data-panel className="-mx-3 mt-4 space-y-5 rounded-xl px-3 py-2">
        {stack.map((g) => (
          <div key={g.group}>
            <h3 className="text-xs font-medium uppercase tracking-wider text-muted">{g.group}</h3>
            <p className="compact-only mt-1 text-sm text-ink/85">{g.items.map((it) => it.name).join(" · ")}</p>
            <ul className="full-only mt-2.5 flex flex-wrap gap-2">
              {g.items.map((it) => (
                <li
                  key={it.name}
                  className="group/chip inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 font-mono text-[0.8125rem] text-ink/85"
                >
                  {it.icon && (
                    // Muted at rest, brand colour on hover
                    <TechIcon
                      slug={it.icon}
                      className="size-3.5 text-muted transition-colors group-hover/chip:text-[var(--brand)]"
                    />
                  )}
                  {it.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
