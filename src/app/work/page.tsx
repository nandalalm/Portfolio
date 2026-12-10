import type { Metadata } from "next";
import Link from "next/link";
import { ProjectGrid } from "@/components/sections/Projects";
import SectionTitle from "@/components/sections/SectionTitle";
import { projects, site } from "@/lib/content";

export const metadata: Metadata = {
  title: `Projects · ${site.name}`,
  description: "Everything I've built: client work and my own projects.",
};

/** Every project (the home page shows only the first few) */
export default function AllProjectsPage() {
  return (
    <>
      <main className="column pb-16 pt-6">
        <div data-sheet="projects">
          <Link href="/" className="text-sm text-muted transition-colors hover:text-ink">
            ← Home
          </Link>
          <div className="mt-6">
            <SectionTitle id="projects">All projects</SectionTitle>
          </div>
        </div>
        <ProjectGrid items={projects} />
      </main>
      <footer className="column border-t border-line py-8 text-xs text-muted">
        <p>© 2026 {site.name}. Built with Next.js.</p>
      </footer>
    </>
  );
}
