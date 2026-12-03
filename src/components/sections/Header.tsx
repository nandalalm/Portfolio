import Link from "next/link";
import ThemeToggle from "../ThemeToggle";
import ViewToggle from "../ViewToggle";

const links = [
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
];

/**
 * Sticky top bar, rendered once in the root layout. Links go to "/#section",
 * which works from any page. The compact-view switch only shows on the home
 * page (<html data-home>, set by HomeFlag), so the header never reads the URL.
 *
 * Living in the layout (not the page) matters: Next.js scrolls to the top on
 * navigation only when the new page's first element is off screen, and a
 * sticky header as that first element never is.
 */
export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="column flex h-14 items-center justify-between gap-4">
        <Link href="/" className="font-pixel text-lg tracking-wide text-ink">
          nandalal<span className="text-accent">.</span>
        </Link>
        <nav aria-label="Sections" className="flex items-center gap-1 sm:gap-2">
          <ul className="hidden items-center gap-1 sm:flex">
            {links.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/#${l.id}`}
                  className="rounded-md px-2.5 py-1.5 text-sm text-muted transition-colors hover:text-ink"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="view-toggle">
            <ViewToggle />
          </div>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
