import { stack } from "@/lib/content";
import { BrandIcon } from "../TechIcon";
import SectionTitle from "./SectionTitle";

export default function Stack() {
  return (
    <section aria-labelledby="stack" className="column mt-10">
      <SectionTitle id="stack">Stack</SectionTitle>
      <div data-sheet="stack" className="-mx-3 mt-4 space-y-5 rounded-xl px-3 py-2">
        {stack.map((g) => (
          <div key={g.group} className="glass-in">
            <h3 className="text-xs font-medium uppercase tracking-wider text-muted">{g.group}</h3>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {g.items.map((it) => (
                <li
                  key={it.name}
                  data-hover-sound
                  className="group/chip inline-flex cursor-default items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 font-mono text-[0.8125rem] text-ink/85 transition-[transform,border-color,background-color,color] duration-150 hover:border-line-strong hover:bg-surface-2 hover:text-ink motion-safe:hover:-translate-y-0.5"
                >
                  {it.icon && (
                    <span className="inline-flex transition-transform duration-150 motion-safe:group-hover/chip:scale-115">
                      <BrandIcon slug={it.icon} className="size-3.5" />
                    </span>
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
