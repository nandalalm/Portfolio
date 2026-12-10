import Link from "next/link";
import HomeLink from "../HomeLink";
import ThemeToggle from "../ThemeToggle";

const links = [
  { href: "/work", label: "Projects" },
  { href: "/#experience", label: "Experience" },
  { href: "/playground", label: "Playground" },
  { href: "/#contact", label: "Contact" },
];

/**
 * Sticky top bar, rendered once in the root layout. Section links go to "/#section",
 * which works from any page; Projects (every project) and the Playground are
 * pages of their own.
 *
 * Living in the layout (not the page) matters: Next.js scrolls to the top on
 * navigation only when the new page's first element is off screen, and a
 * sticky header as that first element never is.
 */
export default function Header() {
  return (
    <header data-sheet="nav" className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="column flex h-14 items-center justify-between gap-4">
        <HomeLink className="font-pixel text-lg tracking-wide text-ink">
          nandalal<span className="text-accent">.</span>
        </HomeLink>
        <nav aria-label="Sections" className="flex items-center gap-1 sm:gap-2">
          <ul className="hidden items-center gap-1 sm:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="rounded-md px-2.5 py-1.5 text-sm text-muted transition-colors hover:text-ink"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
