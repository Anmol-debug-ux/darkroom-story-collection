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
    category: "AI EXPLAINER CHANNEL",
    year: "2026",
    status: "52 Produced",
    summary:
      "Autonomous Hindi/Hinglish documentary explainer channel (Science · Tech · Space · AI · Quantum · Geopolitics) powered by a 6+1 agent Gemini production pipeline and QuantXplore AutoScheduler.",
    points: [
      "46 vertical Shorts (1080×1920, 30 FPS) + 6 Long-Form episodes (1920×1080) produced Dec 12–28, 2026",
      "5-part HPSPC script framework with Hybrid Paper-Photo × Dark-Telemetry visual system & custom BGM",
      "YPP-compliant packaging: synthetic media disclosed, Private-first upload, hi-IN voices (Charon/Puck/Fenrir)",
    ],
    tags: ["46 Shorts", "6 Long-Form", "Gemini Pipeline", "HPSPC", "Hinglish"],
    href: "https://quantxplore-autoscheduler.vercel.app",
    linkLabel: "Open AutoScheduler",
    featured: true,
    order: 5,
  },
];

export const defaultQuantXploreChannel: YouTubeChannelInfo = {
  name: "QuantXplore",
  tagline: "SCIENCE • TECH • SPACE EXPLAINERS",
  description:
    "Autonomous Hindi/Hinglish documentary channel covering AI, space, quantum computing, cybersecurity, semiconductors, and global trade — produced by a 6+1 agent Gemini pipeline (HPSPC + Hybrid Paper-Photo × Dark-Telemetry) and scheduled through QuantXplore AutoScheduler.",
  themes: [
    "AI & Chips",
    "Space & ISRO",
    "Quantum Computing",
    "Cybersecurity",
    "Deep-Tech & Materials",
    "India & Global Trade",
  ],
  cadence: "46 Shorts + 6 Long-Form episodes (Dec 12–28, 2026)",
  status: "All 52 episodes packaged for Private upload via QuantXplore AutoScheduler",
  stats: [
    { label: "Shorts Produced", value: "46 Episodes (PROJECT_001–046)" },
    { label: "Long-Form (16:9)", value: "6 Episodes (LONG_001–006)" },
    { label: "Pipeline", value: "6+1 AI Agents · HPSPC" },
    { label: "Compliance", value: "Private · Synthetic Disclosed" },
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
