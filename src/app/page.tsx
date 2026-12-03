import Profile from "@/components/sections/Profile";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import Stack from "@/components/sections/Stack";
import GitHubActivity from "@/components/sections/GitHubActivity";
import Contact from "@/components/sections/Contact";
import BuildIn from "@/components/BuildIn";
import HomeFlag from "@/components/HomeFlag";
import { site } from "@/lib/content";

export default function Home() {
  return (
    <>
      <main className="pb-16">
        <Profile />
        <About />
        <Experience />
        <Projects />
        <Stack />
        <GitHubActivity />
        <Contact />
      </main>
      <footer className="column border-t border-line py-8 text-xs text-muted">
        <p>
          {/* A fixed year: reading the clock here would make the page dynamic under cacheComponents */}
          © 2026 {site.name}. Built with Next.js.
        </p>
      </footer>
      <BuildIn />
      <HomeFlag />
    </>
  );
}
