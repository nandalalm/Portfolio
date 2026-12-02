import { about } from "@/lib/content";
import SectionTitle from "./SectionTitle";

export default function About() {
  return (
    <section aria-labelledby="about" className="full-only column mt-14">
      <SectionTitle id="about">About</SectionTitle>
      <div data-panel className="-mx-3 mt-2 space-y-3 rounded-xl px-3 py-2 leading-relaxed text-ink/85">
        {about.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </section>
  );
}
