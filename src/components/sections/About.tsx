import { about, experience } from "@/lib/content";
import SectionTitle from "./SectionTitle";

/** The about lines as one paragraph, with EduSolve linked (dotted underline) */
export default function About() {
  const text = about.join(" ");
  const edusolve = experience.find((e) => e.org === "EduSolve")?.href;
  const at = edusolve ? text.indexOf("EduSolve") : -1;
  return (
    <section aria-labelledby="about" className="column mt-10">
      <SectionTitle id="about">About</SectionTitle>
      <div data-sheet="about" className="glass-in -mx-3 mt-2 rounded-xl px-3 py-2">
        <p className="leading-relaxed text-ink/85">
          {at < 0 ? (
            text
          ) : (
            <>
              {text.slice(0, at)}
              <a
                href={edusolve}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-ink underline decoration-muted decoration-dotted decoration-2 underline-offset-[5px] transition-colors hover:decoration-accent"
              >
                EduSolve
              </a>
              {text.slice(at + "EduSolve".length)}
            </>
          )}
        </p>
      </div>
    </section>
  );
}
