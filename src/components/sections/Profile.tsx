import { site } from "@/lib/content";
import Banner from "../Banner";
import ScratchAvatar from "../ScratchAvatar";
import CopyEmail from "../CopyEmail";
import { FileText, GitHub, LinkedIn, MapPin } from "../icons";

const button =
  "inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-line-strong hover:bg-surface";

export default function Profile() {
  return (
    <section id="top" aria-label="Profile" className="column pt-5">
      {/* The street plays a time-lapse on theme change, and hosts the "last train" game */}
      <div className="full-only">
        <Banner />
      </div>

      <div className="px-1 sm:px-4">
        {/* Avatar overlaps the banner's bottom edge; scratch it to reveal the real photo */}
        {/* Steps aside while the banner game is open, so it doesn't cover the road */}
        <div className="full-only avatar-slot">
          <ScratchAvatar photo="/images/profile.webp" avatar="/images/avatar.webp" name={site.name} />
        </div>

        <div data-panel className="-mx-3 mt-1 rounded-xl px-3 py-3">
          <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.02em] sm:text-[2rem]">{site.name}</h1>
          <p className="mt-1 text-ink/90">{site.role}</p>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="size-4" />
            {site.location}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {site.resumeUrl && (
              <a href={site.resumeUrl} target="_blank" rel="noreferrer" className={button}>
                <FileText className="size-4" /> Resume
              </a>
            )}
            <a href={site.github} target="_blank" rel="noreferrer" className={button}>
              <GitHub className="size-4" /> GitHub
            </a>
            <a href={site.linkedin} target="_blank" rel="noreferrer" className={button}>
              <LinkedIn className="size-4" /> LinkedIn
            </a>
            <CopyEmail email={site.email} className={button}>
              Copy email
            </CopyEmail>
          </div>
        </div>
      </div>
    </section>
  );
}
