/**
 * Everything the site says, in one place. Facts come from the resume;
 * anything marked REVIEW is a draft for Nandalal to rewrite in his own words.
 */

export const site = {
  name: "Nandalal M",
  role: "MERN Stack Developer",
  location: "Calicut, Kerala, India",
  timeZone: "Asia/Kolkata",
  email: "nandalalm1729@gmail.com",
  github: "https://github.com/nandalalm",
  githubUser: "nandalalm",
  linkedin: "https://www.linkedin.com/in/nandalalm/",
  /** Public resume PDF (without the phone number). null until it's added to /public */
  resumeUrl: null as string | null,
};

/** REVIEW: three short lines in Nandalal's own voice */
export const about = [
  "I'm a MERN developer from Calicut, Kerala. I build web and mobile apps end to end, from the database rules to the screen people tap.",
  "Right now I'm building a learning app for EduSolve, an online tuition centre, with React Native and Supabase.",
  "I studied botany before I wrote code. In 2024 I switched to software full time at Brototype, and I've been shipping since.",
];

export type Experience = {
  when: string;
  title: string;
  org: string;
  href?: string;
  points: string[];
};

export const experience: Experience[] = [
  {
    when: "Jul 2026 – Present",
    title: "Freelance Full-Stack Developer",
    org: "EduSolve",
    href: "https://edusolvelearn.com/",
    points: [
      "Building a cross-platform LMS app in React Native (Expo) and TypeScript, with student, staff, admin and super-admin roles, video lessons, notes and timed MCQ tests.",
      "Designed the Supabase (PostgreSQL) backend with Row-Level Security and Edge Functions, so role permissions, grading and chapter access are enforced on the server.",
      "Built the web admin dashboard in React and shipped EduSolve's marketing site in Next.js on Cloudflare Pages.",
    ],
  },
  {
    when: "Jul 2024 – Jul 2026",
    title: "Full Stack Development (MERN)",
    org: "Brototype",
    points: ["Two years of professional training, building and deploying full-stack projects end to end."],
  },
  {
    when: "Aug 2020 – Sep 2023",
    title: "B.Sc. Botany",
    org: "Zamorin's Guruvayurappan College, Calicut",
    points: ["Graduated with a CGPA of 7.9 / 10, then moved into software."],
  },
];

export type Project = {
  id: string;
  name: string;
  /** One-line hook */
  tagline: string;
  description: string;
  stack: string[];
  live?: string;
  repo?: string;
  badge?: "Client" | "Live";
  /** Screenshot in /public/images/projects */
  image?: string;
};

export const projects: Project[] = [
  {
    id: "edusolve",
    name: "EduSolve",
    tagline: "A learning app and website for an online tuition centre.",
    description:
      "Client work. The LMS app (React Native, Supabase) is in development; the Next.js marketing site is live, with demo booking by email.",
    stack: ["React Native", "Expo", "Supabase", "PostgreSQL", "Next.js"],
    live: "https://edusolvelearn.com/",
    badge: "Client",
    image: "/images/projects/edusolve.webp",
  },
  {
    id: "fixeify",
    name: "Fixeify",
    tagline: "Book a verified handyman, pay, and chat, in one place.",
    description:
      "MERN and TypeScript platform for users, providers and admins: map-based provider search, slot booking with automatic release, Stripe payments and live chat.",
    stack: ["React", "Node.js", "TypeScript", "MongoDB", "Redis", "Stripe", "Socket.IO"],
    live: "https://fixeify.sytes.net/",
    repo: "https://github.com/nandalalm/Fixeify",
    badge: "Live",
    image: "/images/projects/fixeify.webp",
  },
  {
    id: "subtlety",
    name: "Subtlety",
    tagline: "An anime merchandise store, from catalogue to checkout.",
    description:
      "Full-stack e-commerce with Google sign-in, coupons and offers, a refer-and-earn wallet, Razorpay and cash on delivery, and per-item returns.",
    stack: ["Node.js", "Express", "MongoDB", "EJS", "Razorpay"],
    live: "https://subtlety.sytes.net/",
    repo: "https://github.com/nandalalm/Subtlety",
    badge: "Live",
    image: "/images/projects/subtlety.webp",
  },
  {
    id: "sortmytickets",
    name: "SortMyTickets",
    tagline: "AI that sorts support tickets and drafts the reply.",
    description:
      "Classifies tickets, sets priority and drafts multilingual replies using RAG over help articles, with PII masking, prompt-injection handling and 87 unit tests.",
    stack: ["Next.js", "TypeScript", "Gemini API", "RAG"],
    live: "https://sort-my-tickets.vercel.app/",
    repo: "https://github.com/nandalalm/SortMyTickets",
    badge: "Live",
    image: "/images/projects/sortmytickets.webp",
  },
  {
    id: "rubiks",
    name: "Rubik's Cube Master",
    tagline: "Show a cube to your camera, get the solution.",
    description:
      "Scans each face with HSV colour detection, validates the cube and solves it step by step with the Kociemba algorithm.",
    stack: ["Next.js", "TypeScript", "Computer vision"],
    live: "https://rubiks-cube-master.vercel.app/",
    repo: "https://github.com/nandalalm/Rubiks-Cube-Master",
    badge: "Live",
    image: "/images/projects/rubiks.webp",
  },
];

/** Same groups as the resume. `icon` is a Simple Icons slug where one exists. */
export type StackItem = { name: string; icon?: string };

export const stack: { group: string; items: StackItem[] }[] = [
  {
    group: "Frontend",
    items: [
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextdotjs" },
      { name: "React Native", icon: "react" },
      { name: "Expo", icon: "expo" },
      { name: "Redux Toolkit", icon: "redux" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "TypeScript", icon: "typescript" },
    ],
  },
  {
    group: "Backend",
    items: [
      { name: "Node.js", icon: "nodedotjs" },
      { name: "Express.js", icon: "express" },
      { name: "REST APIs" },
      { name: "JWT", icon: "jsonwebtokens" },
      { name: "Socket.IO", icon: "socketdotio" },
    ],
  },
  {
    group: "Databases",
    items: [
      { name: "MongoDB", icon: "mongodb" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Redis", icon: "redis" },
      { name: "Supabase", icon: "supabase" },
    ],
  },
  {
    group: "Cloud & DevOps",
    items: [
      { name: "Docker", icon: "docker" },
      { name: "AWS EC2" },
      { name: "Google Cloud", icon: "googlecloud" },
      { name: "Cloudflare Pages", icon: "cloudflarepages" },
      { name: "GitHub Actions", icon: "githubactions" },
      { name: "Nginx", icon: "nginx" },
    ],
  },
  {
    group: "AI & Integrations",
    items: [
      { name: "Gemini API", icon: "googlegemini" },
      { name: "RAG" },
      { name: "Stripe", icon: "stripe" },
      { name: "Razorpay", icon: "razorpay" },
      { name: "Google Maps", icon: "googlemaps" },
      { name: "Cloudinary", icon: "cloudinary" },
    ],
  },
  {
    group: "Tools",
    items: [
      { name: "Git", icon: "git" },
      { name: "GitHub", icon: "github" },
      { name: "Postman", icon: "postman" },
      { name: "Figma", icon: "figma" },
    ],
  },
];
