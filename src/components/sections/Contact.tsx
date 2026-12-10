import { site } from "@/lib/content";
import CopyEmail from "../CopyEmail";
import LocalTime from "../LocalTime";
import { GitHub, LinkedIn, Mail } from "../icons";
import SectionTitle from "./SectionTitle";

const link = "inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink";

export default function Contact() {
  return (
    <section aria-labelledby="contact" className="column mt-10">
      <SectionTitle id="contact">Contact</SectionTitle>
      <div data-sheet="say hi" className="glass-in mt-5 rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <p className="text-2xl font-bold tracking-[-0.02em] sm:text-[1.75rem]">Let&rsquo;s build something.</p>
        <p className="mt-2 text-muted">Have a project or a role in mind? Email me and I&rsquo;ll get back to you.</p>
        <CopyEmail
          email={site.email}
          className="mt-6 inline-flex max-w-full items-center gap-2 break-all rounded-xl border border-line-strong bg-bg px-4 py-3 text-left font-mono text-sm text-ink transition-colors hover:border-accent sm:text-base"
        />
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href={`mailto:${site.email}`} className={link}>
            <Mail className="size-4" /> Email
          </a>
          <a href={site.github} target="_blank" rel="noreferrer" className={link}>
            <GitHub className="size-4" /> GitHub
          </a>
          <a href={site.linkedin} target="_blank" rel="noreferrer" className={link}>
            <LinkedIn className="size-4" /> LinkedIn
          </a>
          <span className="text-sm text-muted sm:ml-auto">
            <LocalTime timeZone={site.timeZone} /> in Calicut
          </span>
        </div>
      </div>
    </section>
  );
}
