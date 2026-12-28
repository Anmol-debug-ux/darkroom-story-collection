import { contact, tools } from "./content";

export const profile = {
  brand: "Asai",
  name: "Anmol Srivastava",
  role: "AI Creative Automation Specialist & Builder",
  city: "Gorakhpur, India",
  bio: "Founder of Asai. AI artist, creator, and B.Tech student at MMMUT Gorakhpur building full-stack products, Android apps, and autonomous AI content pipelines.",
  email: contact.email,
  linkedin: contact.linkedin,
  github: contact.github,
  site: contact.site,
  youtube: contact.youtube,
};

export const portfolioTools = tools.map(([name]) => name);

export type ShippedProject = {
  id: string;
  title: string;
  category: string;
  year: string;
  status: string;
  summary: string;
  points: string[];
  tags: string[];
  href?: string;
  linkLabel?: string;
  repoUrl?: string;
  repoLabel?: string;
  featured?: boolean;
  order: number;
};

export type YouTubeVideoItem = {
  id: string;
  title: string;
  url: string;
  description: string;
  topic?: string;
  publishedAt?: string;
  duration?: string;
  status?: string;
  thumbnailUrl?: string;
  order: number;
};

export type YouTubeChannelInfo = {
  name: string;
  handle?: string;
  url?: string;
  tagline: string;
  description: string;
  themes: string[];
  cadence?: string;
  status: string;
  stats?: { label: string; value: string }[];
};

export const selectedWork: ShippedProject[] = [
  {
    id: "attendly",
    title: "Attendly",
    category: "WEB PWA & ANDROID APP",
    year: "2026",
    status: "Shipped",
    summary:
      "Local-first attendance tracker built as both an offline-capable React PWA and a native Kotlin + Jetpack Compose Android app (Obsidian Luxe).",
    points: [
      "75% Survival Calculator & what-if simulator with swipe-to-mark gestures",
      "Mon–Sat timetable, calendar heatmap, Recharts analytics & CSV/PDF exports",
      "Native Android app with Room v3, AlarmManager smart reminders & 20 MMMUT 2026-27 timetables",
    ],
    tags: ["React", "TypeScript", "Kotlin", "Jetpack Compose", "PWA", "Firebase"],
    href: "https://attendence-tracker-gamma.vercel.app",
    linkLabel: "Open Web App",
    featured: true,
    order: 1,
  },
  {
    id: "mantrastra-assessment",
    title: "MantraStra Assessment Portal",
    category: "FULL-STACK ASSESSMENT",
    year: "2026",
    status: "Live",
    summary:
      "Private, production-grade examination, live monitoring, analytics, and team-selection platform powered by Next.js 16 and Firebase.",
    points: [
      "6 prebuilt 30-minute quizzes (180 questions across Git & GitHub and Prompt Engineering)",
      "Server-verified custom token auth, isolated question keys & defense-in-depth Firestore rules",
      "Real-time onSnapshot monitoring, server-anchored timers & automated weighted rankings",
    ],
    tags: ["Next.js 16", "TypeScript", "Firebase", "Firestore Rules", "Recharts", "Vercel"],
    href: "https://mantrastra-assessment.vercel.app",
    linkLabel: "Visit Portal",
    repoUrl: "https://github.com/Anmol-debug-ux/mantrastra-assessment-",
    repoLabel: "GitHub",
    featured: true,
    order: 2,
  },
  {
    id: "lostlink-mmmut",
    title: "LostLink — MMMUT",
    category: "CAMPUS PLATFORM",
    year: "2026",
    status: "Live",
    summary:
      "Security-first campus lost & found platform for MMMUT Gorakhpur with zero-API-key schematic mapping and verified QR handover.",
    points: [
      "Public/private Firestore collection split with RBAC, App Check & immutable audit logs",
      "Custom interactive SVG campus map across 10 MMMUT zones with live markers",
      "Explainable rule-based matching, Q&A verification & dual-confirmed QR handover",
    ],
    tags: ["Next.js 15", "Firebase", "Tailwind CSS", "Zod", "SVG Map", "QR Handover"],
    href: "https://lostlink-mmmut.vercel.app",
    linkLabel: "Open LostLink",
    repoUrl: "https://github.com/Anmol-debug-ux/Campus-innovaation-lost-and-found",
    repoLabel: "GitHub",
    featured: true,
    order: 3,
  },
  {
    id: "quantxplore-autoscheduler",
    title: "QuantXplore AutoScheduler",
    category: "AI AUTOMATION TOOL",
    year: "2026",
    status: "Live",
    summary:
      "AI-powered YouTube Shorts auto-uploader and scheduler built with Next.js 16, Google Gemini, and YouTube Data API v3.",
    points: [
      "Parses Gemini metadata, QA reports & storyboards (.md, .txt, .docx, .pdf) automatically",
      "Locks YouTube compliance (synthetic media disclosure & no paid promo) with IST slot scheduling",
      "Direct browser-to-YouTube resumable uploads bypassing serverless body limits",
    ],
    tags: ["Next.js 16", "@google/genai", "YouTube Data API v3", "OAuth 2.0", "Vercel"],
    href: "https://quantxplore-autoscheduler.vercel.app",
    linkLabel: "Launch Scheduler",
    featured: true,
    order: 4,
  },
  {
    id: "quantxplore-youtube",
    title: "QuantXplore YouTube Channel",
    category: "AI SHORTS CHANNEL",
    year: "2026",
    status: "Active",
    summary:
      "Autonomous short-form video channel fueled by Gemini scripting pipelines and automated publishing via QuantXplore AutoScheduler.",
    points: [
      "End-to-end automated workflow: ideation, scripting, storyboard, QA report & metadata extraction",
      "Scheduled publishing slots in IST with automated synthetic-media compliance",
      "Manage channel details & video entries live from the Asai Firebase Studio (/admin)",
    ],
    tags: ["YouTube Shorts", "AI Video", "Gemini", "Automation"],
    featured: true,
    order: 5,
  },
];

export const defaultQuantXploreChannel: YouTubeChannelInfo = {
  name: "QuantXplore",
  tagline: "Autonomous AI Short-Form Video Pipeline",
  description:
    "Powered by Asai & QuantXplore AutoScheduler — turning Gemini-authored scripts, storyboards, and QA metadata into scheduled YouTube Shorts.",
  themes: ["AI Short Videos", "Autonomous Publishing", "Science & Tech Explainers"],
  cadence: "Scheduled IST slots — 9:00 AM · 12:00 PM · 3:00 PM",
  status: "Channel info & video catalog pending sync from Gemini pinned chat",
  stats: [
    { label: "Pipeline", value: "Gemini → AutoScheduler" },
    { label: "Schedule", value: "3 Daily IST Slots" },
    { label: "Compliance", value: "Synthetic Media Locked" },
  ],
};

export const defaultQuantXploreVideos: YouTubeVideoItem[] = [];

export const records = [
  {
    date: "2026",
    title: "Asai Studio & Product Launches",
    detail:
      "Attendly (Web + Android), MantraStra Assessment, LostLink MMMUT & QuantXplore AutoScheduler",
    label: "Full-stack & AI engineering",
  },
  {
    date: "EDUCATION",
    title: "B.Tech student",
    detail: "Madan Mohan Malaviya University of Technology",
    label: "Gorakhpur, India",
  },
  {
    date: "CREATIVE PRACTICE",
    title: "AI art, video & automation",
    detail: "Design, generative films, autonomous YouTube pipelines & workflow automation",
    label: "Asai independent studio",
  },
];

export const skills = [
  {
    label: "01 / DESIGN",
    items: ["AI graphic design", "Character design", "Thumbnails", "Presentation design"],
  },
  {
    label: "02 / MOTION",
    items: ["AI video production", "AI avatars", "2D animation", "Cinematic AI films"],
  },
  {
    label: "03 / SYSTEMS",
    items: [
      "Prompt engineering",
      "Creative automation",
      "n8n · Zapier · Make",
      "YouTube pipelines",
    ],
  },
  {
    label: "04 / ENGINEERING",
    items: [
      "React · Next.js · TanStack",
      "TypeScript · Tailwind",
      "Firebase Auth & Firestore",
      "Kotlin · Android",
    ],
  },
];
