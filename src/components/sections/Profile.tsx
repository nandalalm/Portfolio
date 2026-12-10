import { site } from "@/lib/content";
import Banner from "../Banner";
import ScratchAvatar from "../ScratchAvatar";
import CopyEmail from "../CopyEmail";
import { FileText, GitHub, LinkedIn, MapPin } from "../icons";

const button =
  "inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-line-strong hover:bg-surface";
const iconButton =
  "grid size-9 place-items-center rounded-full border border-line text-ink/85 transition-colors hover:border-line-strong hover:bg-surface hover:text-ink";

export default function Profile() {
  return (
    <section id="top" aria-label="Profile" className="column pt-5">
      {/* The street plays a time-lapse on theme change; a train, lamps and a cat live in it */}
      <div>
        <Banner />
      </div>

      <div className="mt-5 px-1 sm:px-4">
        {/* Under the banner, one row: the avatar (scratch it to reveal the real photo),
            the name and details, and the links on the right, all centred on each other */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="shrink-0 self-start sm:self-center">
            <ScratchAvatar photo="/images/profile.webp" avatar="/images/avatar-v3.webp" name={site.name} />
          </div>

          {/* name and details beside the avatar; the links on the right of the same row */}
          <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div data-sheet="name" className="min-w-0">
              <h1 className="font-display text-[1.875rem] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[2.125rem]">{site.name}</h1>
              {/* role in mono, then the place, small and muted */}
              <p className="mt-2 font-mono text-[0.9375rem] text-ink/80">{site.role}</p>
              <p className="mt-1 flex items-center gap-1 font-mono text-[0.8125rem] text-muted">
                <MapPin className="size-3.5" />
                {site.location}
              </p>
            </div>

            <div data-sheet="links" className="flex shrink-0 items-center gap-2">
              {site.resumeUrl && (
                <a href={site.resumeUrl} target="_blank" rel="noreferrer" className={button}>
                  <FileText className="size-4" /> Resume
                </a>
              )}
              <a href={site.github} target="_blank" rel="noreferrer" className={iconButton} aria-label="GitHub" title="GitHub">
                <GitHub className="size-4" />
              </a>
              <a href={site.linkedin} target="_blank" rel="noreferrer" className={iconButton} aria-label="LinkedIn" title="LinkedIn">
                <LinkedIn className="size-4" />
              </a>
              <CopyEmail email={site.email} className={iconButton} iconOnly />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
