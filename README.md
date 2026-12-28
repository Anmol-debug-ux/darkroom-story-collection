# Asai

**Asai** is the creative & AI engineering portfolio of **Anmol Srivastava** — showcasing AI creative production, automation systems, full-stack web apps, mobile engineering, and the **QuantXplore** ecosystem.

- **Live site:** https://asaiprod.vercel.app
- **Stack:** TanStack Start, React 19, Vite, Tailwind CSS v4, TypeScript, Firebase (Auth + Cloud Firestore), Gemini API
- **Host:** Vercel

## Local Development

```sh
npm install
npm run dev
```

## Verification

```sh
npm test
npm run lint
npm run build
```

## Environment Variables

Copy `.env.example` to `.env.local` (and add the same variables on Vercel):

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_DATABASE_ID` *(if using a named Firestore Enterprise database)*
- `VITE_ADMIN_EMAIL` *(defaults to `srivasanmolrj@gmail.com`)*
- `GEMINI_API_KEY` *(server-only — enables `/api/chat` with Google Gemini)*
- `GEMINI_MODEL` *(optional — defaults to `gemini-3.6-flash`)*

## Firebase Backend

- `inquiries` — contact form submissions (validated public create; admin-only read/update/delete)
- `projects` — dynamic featured projects managed from `/admin`
- `youtubeChannels` & `youtubeVideos` — QuantXplore channel metadata & Shorts managed from `/admin`
- `/admin` — Firebase Auth protected studio dashboard
