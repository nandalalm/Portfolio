import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Pixelify_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/sections/Header";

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
 *  - view: compact if ?view=compact is in the URL or was picked before
 *  - intro: the manga-panel build-in, once per session (see BuildIn.tsx);
 *    removed after 3.5s regardless, so content can never stay hidden
 */
const prePaintScript = `try{var d=document.documentElement,s=localStorage;
if(s.getItem("theme")==="light")d.dataset.theme="light";
var v=new URLSearchParams(location.search).get("view")||s.getItem("view");
if(v==="compact")d.dataset.view="compact";
if(!sessionStorage.getItem("built")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
d.classList.add("intro");sessionStorage.setItem("built","1");
setTimeout(function(){d.classList.remove("intro")},3500)}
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
      </body>
    </html>
  );
}
