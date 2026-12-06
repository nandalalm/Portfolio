import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Pixelify_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/sections/Header";
import { introScript } from "@/components/intro-script";

const body = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin"] });
const pixel = Pixelify_Sans({ variable: "--font-pixel-face", subsets: ["latin"] });
const code = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Nandalal M · MERN Stack Developer",
  description:
    "MERN stack developer from Calicut, Kerala. Full-stack web and mobile apps with React, Node.js, MongoDB, React Native and Supabase.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0d18" },
    { media: "(prefers-color-scheme: light)", color: "#f5efe4" },
  ],
};

/**
 * Runs before the first paint, so nothing flashes:
 *  - theme: dark by default, light if the visitor picked it before
 *  - intro: the manga-page build-in (see intro-script.ts), whenever the home page
 *    is loaded or reloaded (not when coming back to it through the site's own
 *    links, which don't reload the page). Only on the home page, since that's
 *    where it runs; the veil lifts after 8 s regardless, in case scripts fail
 */
const prePaintScript = `try{var d=document.documentElement,s=localStorage;
if(s.getItem("theme")==="light")d.dataset.theme="light";
if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
d.classList.add("intro");
setTimeout(function(){d.classList.remove("intro")},8000)}
}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme attribute is set by the script before React hydrates
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${body.variable} ${pixel.variable} ${code.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaintScript }} />
      </head>
      <body>
        <Header />
        {children}
        {/* the first-load intro starts as soon as the HTML is here, before the site's scripts */}
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </body>
    </html>
  );
}
