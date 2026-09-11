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
  /** The resume PDF, in /public */
  resumeUrl: "https://drive.google.com/file/d/1Q0kfmXAn1FaV-M0AssOXU9zLYM7UhI9Y/view?usp=sharing" as string | null,
};

/** REVIEW: three short lines in Nandalal's own voice */
export const about = [
  "I'm a MERN developer from Calicut, Kerala. I build web and mobile apps end to end, from the database rules to the screen people tap.",
  "Right now I'm building a learning app for EduSolve, an online tuition centre, with React Native and Supabase.",
  "Along the way I've built logins and role-based access, payments, live chat and, lately, AI features with RAG and the Gemini API.",
  "I studied botany before I wrote code. In 2024 I switched to software full time at Brototype, and I've been shipping since.",
];

export type Experience = {
  when: string;
  title: string;
  org: string;
  href?: string;
  /** Extra links under the organisation (a certificate, say) */
  links?: { label: string; href: string }[];
  points: string[];
};

export const experience: Experience[] = [
  {
    when: "Jul 2026 – Present",
    title: "Freelance Full-Stack Developer",
    org: "EduSolve",
    href: "https://edusolvelearn.com/",
    points: [
      "Built a cross-platform LMS in React Native (Expo) and TypeScript for Android, iOS and tablets, with 4 user roles, video lessons, notes, timed MCQ exams and progress tracking.",
      "Designed a Supabase (PostgreSQL) backend with Row-Level Security and Edge Functions for server-side grading, dated paid access and audit logs, covered by per-role tests.",
      "Integrated Mux signed video streaming with resumable uploads; added device verification, step-up codes and one-device login, and fixed 8 issues from a security audit.",
      "Built a React (Vite) admin dashboard sharing code with the app; deployed it and a Next.js marketing site on Cloudflare Pages with CI/CD.",
    ],
  },
];

export type Education = {
  when: string;
  title: string;
  org: string;
  note?: string;
  /** Links beside it (a certificate, say) */
  links?: { label: string; href: string }[];
};

/** As on the resume: the MERN training first, then the degree */
export const education: Education[] = [
  {
    when: "Jul 2024 – Jul 2026",
    title: "Professional Training in Full Stack Development (MERN Stack)",
    org: "Brototype",
    links: [{ label: "Certificate", href: "https://drive.google.com/file/d/1ddOe5GLqQIx0iG6KbNwUcH6F8DHAt98w/view?usp=sharing" }],
  },
  {
    when: "Aug 2020 – Sep 2023",
    title: "B.Sc. Botany",
    org: "Zamorin's Guruvayurappan College, Calicut",
    note: "CGPA 7.9 / 10",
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
  badge?: "Client" | "Live" | "In development";
  /** Screenshot in /public/images/projects */
  image?: string;
  caseStudy: CaseStudy;
};

/** REVIEW: drafted from the resume. Rewrite in your own words and add details only you know. */
export type CaseStudy = {
  role: string;
  status: string;
  /** The problem, in a sentence or two */
  brief: string;
  built: string[];
  hard: { title: string; text: string }[];
};

export const projects: Project[] = [
  {
    id: "edusolve-lms",
    name: "EduSolve LMS",
    tagline: "A learning app, admin dashboard and backend for an online tuition centre.",
    description:
      "Client work, in development. A React Native app for students and staff, a React admin dashboard, and a Supabase backend with server-side rules and signed video.",
    stack: ["React Native", "Expo", "TypeScript", "Supabase", "PostgreSQL", "Mux", "React"],
    badge: "In development",
    image: "/images/projects/edusolve-lms.webp",
    caseStudy: {
      role: "Freelance full-stack developer (client project)",
      status: "In development · coming to the Play Store",
      brief:
        "EduSolve is an online tuition centre. They needed one learning platform for their students, staff and admins: lessons and tests in an app, and a dashboard to run it all.",
      built: [
        "A cross-platform LMS in React Native (Expo) and TypeScript for Android, iOS and tablets, with 4 user roles, video lessons, notes, timed MCQ exams and progress tracking.",
        "A Supabase (PostgreSQL) backend with Row-Level Security and Edge Functions for server-side grading, dated paid access and audit logs, covered by per-role tests.",
        "Mux signed video streaming with resumable uploads.",
        "Device verification, step-up codes and one-device login, plus fixes for 8 issues from a security audit.",
        "A React (Vite) admin dashboard that shares code with the app, deployed on Cloudflare Pages with CI/CD.",
      ],
      hard: [
        {
          title: "Rules that live on the server",
          text: "Role permissions, test grading and dated paid access are enforced in the database with Row-Level Security and Edge Functions, not in the app, so a modified client can't get around them. Every database rule has tests for each role.",
        },
        {
          title: "Edits that don't overwrite each other",
          text: "Staff can edit the same content at the same time, so updates use version checks and safe retries instead of last-write-wins.",
        },
        {
          title: "Protecting paid content",
          text: "Videos stream through Mux with signed URLs, and one-device login, device verification and step-up codes keep course material with the students who paid for it.",
        },
        {
          title: "Acting on a security audit",
          text: "A security audit of the app turned up 8 issues; each one was fixed and the fix covered by tests.",
        },
      ],
    },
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
    caseStudy: {
      role: "Solo full-stack project",
      status: "Live",
      brief:
        "A platform where people find a nearby handyman, book a time slot, pay and chat, with separate experiences for users, providers and admins.",
      built: [
        "A MERN and TypeScript app structured with SOLID principles, DTO mapping and a repository layer.",
        "Role-based access for users, providers and admins, secured with JWT and OTP verification.",
        "Provider discovery on Google Maps and slot booking.",
        "Stripe payments with secure webhooks, plus Socket.IO chat and notifications.",
        "Deployment with Docker and CI/CD to a Google Cloud VM behind Nginx.",
      ],
      hard: [
        {
          title: "Holding and releasing slots",
          text: "A slot is held while someone books it, and released automatically if they don't finish. Redis and BullMQ jobs handle the release and clean-up, so slots never stay stuck.",
        },
        {
          title: "Trusting payments",
          text: "Bookings are confirmed from Stripe's webhooks rather than the browser, so a closed tab or a tampered request can't mark an unpaid booking as paid.",
        },
      ],
    },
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
    caseStudy: {
      role: "Solo full-stack project",
      status: "Live",
      brief: "An online store for anime merchandise, from browsing the catalogue to returns.",
      built: [
        "A Node.js, Express and MongoDB store with server-rendered EJS pages.",
        "Product catalogue with Cloudinary image uploads.",
        "Sign-in with OTP email verification and Google OAuth 2.0.",
        "Razorpay and cash-on-delivery checkout.",
        "Deployment on a Google Cloud VM behind Nginx.",
      ],
      hard: [
        {
          title: "Coupons, offers and a wallet",
          text: "Coupon and offer engines, plus a refer-and-earn wallet, all have to agree on the final price of an order.",
        },
        {
          title: "Returns per item",
          text: "Customers can cancel or return individual items from an order, not just the whole order, so every total and refund is worked out per item.",
        },
      ],
    },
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
    caseStudy: {
      role: "Solo project",
      status: "Live",
      brief:
        "Support teams lose time reading, sorting and answering tickets by hand. SortMyTickets reads each ticket, ranks it and drafts a reply from the help articles.",
      built: [
        "A Next.js and TypeScript app using the Gemini API.",
        "Ticket classification and priority, with multilingual draft replies.",
        "Retrieval-augmented generation (RAG) over help articles, so replies are grounded in real answers.",
        "87 unit tests and a GitHub Actions CI pipeline.",
      ],
      hard: [
        {
          title: "Keeping personal data out of the model",
          text: "Personal information in a ticket is masked before anything is sent to the AI.",
        },
        {
          title: "Tickets that try to give orders",
          text: "A ticket can contain text written to manipulate the model, so the app handles prompt injection instead of trusting ticket content.",
        },
      ],
    },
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
    caseStudy: {
      role: "Solo project",
      status: "Live",
      brief: "Show the six faces of a scrambled Rubik's Cube to your camera and get a step-by-step solution.",
      built: [
        "A Next.js and TypeScript app that reads the cube through the camera in real time.",
        "HSV colour detection for each sticker, and a manual editor to fix any misreads.",
        "Cube validation before solving.",
        "Step-by-step solutions from the Kociemba algorithm.",
      ],
      hard: [
        {
          title: "Reading colours from a camera",
          text: "Sticker colours shift with lighting, so detection uses HSV rather than raw RGB, and the editor lets you correct anything it gets wrong.",
        },
        {
          title: "Impossible cubes",
          text: "A misread can describe a cube that can't exist, so the app validates the cube before handing it to the solver.",
        },
      ],
    },
  },
  {
    id: "messageapp",
    name: "MessageApp",
    tagline: "Live polls and a group chat, both updating in real time.",
    description:
      "MERN and TypeScript: create polls and watch votes land live, chat with typing indicators and image sharing, behind OTP sign-up and JWT sessions.",
    stack: ["React", "TypeScript", "Node.js", "MongoDB", "Socket.IO", "Redis", "AWS S3", "InversifyJS"],
    repo: "https://github.com/nandalalm/Message-App",
    image: "/images/projects/messageapp.webp",
    caseStudy: {
      role: "Solo full-stack project",
      status: "Code on GitHub",
      brief:
        "One app for two real-time things: polls whose results update for everyone the moment someone votes, and a group chat to talk about them.",
      built: [
        "A React 19 (Vite, TypeScript) frontend with Redux Toolkit and Tailwind CSS, and a Node.js and Express API on MongoDB Atlas.",
        "Polls with multiple options, live vote counts over Socket.IO, and views for active polls, past polls and your own.",
        "A global chat with typing indicators, editing and deleting your own messages, and paginated history.",
        "Bulk image sharing in the chat, uploaded straight to S3 with presigned URLs; profile photos on S3 too.",
        "Sign-up with an emailed OTP (Nodemailer, Redis), JWT access and refresh tokens in HttpOnly cookies, and password reset.",
      ],
      hard: [
        {
          title: "Everyone sees the same count",
          text: "A vote is saved, then broadcast over Socket.IO, so every open screen updates at once instead of polling the server. Repeat votes from the same user are blocked.",
        },
        {
          title: "Images that skip the server",
          text: "The API hands out short-lived S3 presigned URLs and the browser uploads directly to S3, so big images never pass through the Node server.",
        },
        {
          title: "A backend that's easy to change",
          text: "Data access sits behind repositories and services are wired with InversifyJS dependency injection, keeping business logic separate and testable.",
        },
      ],
    },
  },
  {
    id: "crm-dashboard",
    name: "CRM Dashboard",
    tagline: "A customer dashboard where every filter lives in the URL.",
    description:
      "A take-home task: Next.js, React Query and shadcn/ui, with full CRUD, filters you can bookmark, drag-and-drop ordering, bulk actions and CSV export.",
    stack: ["Next.js", "TypeScript", "React Query", "shadcn/ui", "Zod", "Tailwind CSS"],
    live: "https://crm-dashboard-greentiq-task.vercel.app/",
    repo: "https://github.com/nandalalm/Customer-Management-System",
    badge: "Live",
    image: "/images/projects/crm.webp",
    caseStudy: {
      role: "Solo project (a take-home task)",
      status: "Live",
      brief:
        "A customer management dashboard built as a take-home task: browse, search, filter and edit customers quickly, on top of a mock API.",
      built: [
        "Next.js 16 (App Router) API routes over an in-memory store seeded with 50 customers.",
        "A typed service layer (axios) and React Query hooks for every read and write, with cache invalidation after changes.",
        "A table with sorting, pagination, a customer drawer for viewing, editing and creating, and forms validated with react-hook-form and Zod.",
        "A filter sidebar (status, company, date range, phone, email) with one-click presets and saved filters.",
        "Drag-and-drop row ordering (dnd-kit), bulk status changes and deletes, CSV export, and light and dark themes.",
      ],
      hard: [
        {
          title: "The URL is the state",
          text: "Search, filters, sorting, page and page size all live in the URL (nuqs), so any view can be bookmarked, shared or reloaded exactly as it was.",
        },
        {
          title: "Edits that feel instant",
          text: "Updates are optimistic: the table changes straight away and rolls back if the request fails.",
        },
        {
          title: "Bulk actions that report honestly",
          text: "Bulk deletes and status changes run with Promise.allSettled, so a few failures don't stop the rest, and a toast sums up what worked.",
        },
      ],
    },
  },
  {
    id: "imageapp",
    name: "ImageApp",
    tagline: "Upload, reorder and manage your images, stored on S3.",
    description:
      "MERN and TypeScript image manager: bulk uploads to S3 with presigned URLs, drag-and-drop ordering that's saved, and edits and deletes that clean up S3 too.",
    stack: ["React", "TypeScript", "Node.js", "MongoDB", "AWS S3", "Redis", "Nginx"],
    repo: "https://github.com/nandalalm/Image-Management-App",
    image: "/images/projects/imageapp.webp",
    caseStudy: {
      role: "Solo full-stack project",
      status: "Code on GitHub",
      brief:
        "A personal image library: sign up, upload images in bulk with titles, put them in the order you want, and edit or delete them.",
      built: [
        "A React (Vite, TypeScript) frontend with Tailwind CSS and a Node.js and Express API on MongoDB Atlas.",
        "Bulk uploads with titles, stored in S3 through presigned URLs.",
        "Drag-and-drop reordering, with the new order saved.",
        "Editing and deleting images, with the files removed from S3 as well.",
        "OTP sign-up (Nodemailer, Redis), JWT authentication, password reset and profile photos; deployed on AWS behind an Nginx reverse proxy.",
      ],
      hard: [
        {
          title: "Files and records that stay in sync",
          text: "Each image is a file in S3 and a record in MongoDB, so deleting or replacing one removes the S3 object too, leaving no orphaned files behind.",
        },
        {
          title: "Uploads straight to S3",
          text: "The browser uploads directly to S3 with presigned URLs, so large batches don't go through the API server.",
        },
        {
          title: "Order that persists",
          text: "Dragging an image to a new place saves the new order, so the library looks the same next time you open it.",
        },
      ],
    },
  },
  {
    id: "edusolve-website",
    name: "EduSolve Website",
    tagline: "The marketing site for an online tuition centre.",
    description:
      "Client work, live. A Next.js site on Cloudflare Pages that turns visitors into demo-class bookings, with tutor applications and ad tracking.",
    stack: ["Next.js", "Cloudflare Pages", "EmailJS", "Meta Pixel"],
    live: "https://edusolvelearn.com/",
    badge: "Client",
    image: "/images/projects/edusolve.webp",
    caseStudy: {
      role: "Freelance developer (client project)",
      status: "Live",
      brief: "EduSolve needed a website that explains what they teach and turns visitors into demo-class bookings.",
      built: [
        "The marketing site in Next.js, deployed on Cloudflare Pages.",
        "Demo-class booking by email with EmailJS.",
        "A Google Form for tutor applications.",
        "Meta Pixel tracking for their ad campaigns.",
      ],
      hard: [],
    },
  },
];

/** The Playground: small things built for fun (compact cards, no case studies) */
export type PlaygroundItem = {
  id: string;
  name: string;
  /** One or two lines: what it is and why it exists */
  blurb: string;
  live?: string;
  repo?: string;
  image?: string;
  stack: string[];
};

export const playground: PlaygroundItem[] = [
  {
    id: "water",
    name: "Ripple",
    blurb: "A water surface simulated on the GPU: stir it with your cursor, click to drop ripples, or start the rain and watch the word bend.",
    live: "/playground/water.html",
    image: "/images/projects/ripple.webp",
    stack: ["WebGL2", "GLSL", "JavaScript"],
  },
  {
    id: "keys",
    name: "Keys",
    blurb: "A 3D mechanical keyboard you can type on, with synthesised switch sounds, backlight modes, keycap themes and a typing test.",
    live: "/playground/keyboard.html",
    image: "/images/projects/keys.webp",
    stack: ["three.js", "WebGL", "Web Audio"],
  },
  {
    id: "magnets",
    name: "Magnets",
    blurb: "Iron filings on paper line up along the field of a bar magnet. Drag it, turn it, flip it, and tap the paper to watch the pattern settle.",
    live: "/playground/magnets.html",
    image: "/images/projects/magnets.webp",
    stack: ["WebGL2", "Canvas", "Web Audio"],
  },
  {
    id: "cradle",
    name: "Newton's Cradle",
    blurb: "Pull back one, two or three balls and let go: real collision physics, a clack for every hit, slow motion and three finishes.",
    live: "/playground/cradle.html",
    image: "/images/projects/cradle.webp",
    stack: ["three.js", "WebGL", "Web Audio"],
  },
  {
    id: "shirt",
    name: "Shirt",
    blurb: "A T-shirt on a table, simulated live on your graphics card. Fold it, lift it, drop it in a heap, and switch between cotton, silk and denim.",
    live: "/playground/shirt.html",
    image: "/images/projects/shirt.webp",
    stack: ["WebGPU", "WGSL", "three.js"],
  },
];

/** Same groups as the resume. `icon` is a Simple Icons slug where one exists. */
/** `icon`: a Simple Icons slug, or one of the plain icons in TechIcon.tsx ("api", "server", "rag") */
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
      { name: "REST APIs", icon: "api" },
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
      { name: "AWS EC2", icon: "server" },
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
      { name: "RAG", icon: "rag" },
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
