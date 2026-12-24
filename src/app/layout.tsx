import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Pixelify_Sans, Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";
import Header from "@/components/sections/Header";
import ScrollOnNavigate from "@/components/ScrollOnNavigate";
import SmoothScroll from "@/components/SmoothScroll";
import { introScript, introStyle } from "@/components/intro-script";
import UiSounds from "@/components/UiSounds";

const body = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin"] });
const pixel = Pixelify_Sans({ variable: "--font-pixel-face", subsets: ["latin"] });
const code = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"] });
/** The name at the top: round and geometric like the body text, a step lighter than bold */
const display = Sora({ variable: "--font-display-face", weight: "600", subsets: ["latin"] });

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
 *  - theme: light by default, dark if the visitor picked it before
 *  - intro: the manga-page build-in (see intro-script.ts), whenever a page is
 *    loaded or reloaded (not on moving between pages through the site's own
 *    links, which don't reload the page); the veil lifts after 8 s regardless,
 *    in case scripts fail
 *  - a reload of the home page starts at the top, as a first visit does (not
 *    where it was scrolled to, or at a #section it was left on). Other pages
 *    (all projects, a case study) keep their place: the site saves it when the
 *    page unloads and puts it back once the content is in (the browser's own
 *    restore can come too early, before a case study has streamed in). The browser
 *    can still jump to the old spot, any time until everything has loaded, so the
 *    page is held in its place (window.__place) until the visitor scrolls,
 *    taps or types, or a moment after loading; that only counts once the intro has begun, as until then the
 *    page is blank (it may be the tail of a scroll, or the refresh keys themselves)
 */
const prePaintScript = `try{var d=document.documentElement,s=localStorage,ss=sessionStorage,h=history,p=location.pathname;
if(s.getItem("theme")==="dark")d.dataset.theme="dark";
addEventListener("pagehide",function(){try{ss.setItem("y:"+location.pathname,String(Math.round(scrollY)))}catch(e){}});
var nav=performance.getEntriesByType("navigation")[0];
if(nav&&nav.type==="reload"){h.scrollRestoration="manual";
if(p==="/"&&location.hash)h.replaceState(h.state,"",p+location.search);
var y=p==="/"?0:+(ss.getItem("y:"+p)||0),held=true,ev=["wheel","touchstart","keydown","pointerdown"];
var place=window.__place=function(){if(held&&Math.abs(scrollY-y)>1)scrollTo({top:y,behavior:"instant"})};
var drop=function(){held=false;removeEventListener("scroll",place)};
var free=function(){if(d.classList.contains("intro"))return;drop();ev.forEach(function(e){removeEventListener(e,free)});
var auto=function(){h.scrollRestoration="auto"};if(document.readyState==="complete")auto();else addEventListener("load",function(){setTimeout(auto,300)})};
ev.forEach(function(e){addEventListener(e,free,{passive:true})});
addEventListener("scroll",place,{passive:true});
place();addEventListener("load",function(){place();requestAnimationFrame(place);setTimeout(place,300);setTimeout(drop,600)})}
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
d.classList.add("intro");
setTimeout(function(){d.classList.remove("intro")},8000)}
}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme attribute is set by the script before React hydrates
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${body.variable} ${pixel.variable} ${code.variable} ${display.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaintScript }} />
        {/* the intro's own styles, here so they work before the stylesheet arrives */}
        <style dangerouslySetInnerHTML={{ __html: introStyle }} />
      </head>
      <body>
        <UiSounds />
        <Header />
        <ScrollOnNavigate />
        <SmoothScroll />
        {children}
        {/* the first-load intro starts as soon as the HTML is here, before the site's scripts */}
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </body>
    </html>
  );
}
