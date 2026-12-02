import ThemeToggle from "../ThemeToggle";
import ViewToggle from "../ViewToggle";

const links = [
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#stack", label: "Stack" },
  { href: "#contact", label: "Contact" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="column flex h-14 items-center justify-between gap-4">
        <a href="#top" className="font-pixel text-lg tracking-wide text-ink">
          nandalal<span className="text-accent">.</span>
        </a>
        <nav aria-label="Sections" className="flex items-center gap-1 sm:gap-2">
          <ul className="hidden items-center gap-1 sm:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-md px-2.5 py-1.5 text-sm text-muted transition-colors hover:text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <ViewToggle />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
