import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { ArrowLeft, Database, LogOut, Mail, Plus, RefreshCw, Trash2, Youtube } from "lucide-react";
import { toast } from "sonner";
import {
  ADMIN_EMAIL,
  createGoogleProvider,
  getFirebaseAuth,
  isFirebaseConfigured,
} from "@/lib/firebase";
import {
  deleteInquiry,
  deleteProject,
  deleteYouTubeVideo,
  fetchQuantXplore,
  saveChannelInfo,
  saveProject,
  saveYouTubeVideo,
  seedInitialPortfolioData,
  subscribeInquiries,
  subscribeProjects,
  updateInquiry,
  type InquiryRecord,
  type InquiryStatus,
} from "@/lib/asai-db";
import {
  defaultQuantXploreChannel,
  type ShippedProject,
  type YouTubeChannelInfo,
  type YouTubeVideoItem,
} from "@/lib/portfolio";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Studio — Asai" },
      {
        name: "description",
        content: "Manage Asai inquiries, projects, and QuantXplore YouTube data.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminStudio,
});

type Tab = "inquiries" | "projects" | "quantxplore";

function AdminStudio() {
  const [user, setUser] = useState<User | null>(null);
  const [hasAdminClaim, setHasAdminClaim] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState<Tab>("inquiries");

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [projects, setProjects] = useState<ShippedProject[]>([]);
  const [channel, setChannel] = useState<YouTubeChannelInfo>(defaultQuantXploreChannel);
  const [videos, setVideos] = useState<YouTubeVideoItem[]>([]);
  const [dbError, setDbError] = useState("");
  const [seeding, setSeeding] = useState(false);

  const [newProj, setNewProj] = useState({
    id: "",
    title: "",
    category: "WEB PROJECT",
    year: "2026",
    status: "Live",
    summary: "",
    points: "",
    tags: "",
    href: "",
    linkLabel: "Open App",
    repoUrl: "",
    order: 6,
  });

  const [newVid, setNewVid] = useState({
    id: "",
    title: "",
    url: "",
    description: "",
    topic: "",
    duration: "",
    publishedAt: "",
    status: "Published",
    thumbnailUrl: "",
    order: 1,
  });

  const configured = isFirebaseConfigured();

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthReady(true);
      return;
    }
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        void u
          .getIdTokenResult()
          .then((res) => setHasAdminClaim(res.claims["admin"] === true))
          .catch(() => setHasAdminClaim(false))
          .finally(() => setAuthReady(true));
      } else {
        setHasAdminClaim(false);
        setAuthReady(true);
      }
    });
  }, []);

  const isAllowedAdmin =
    Boolean(user) &&
    Boolean(user?.emailVerified) &&
    (hasAdminClaim || user?.email?.toLowerCase() === ADMIN_EMAIL);

  useEffect(() => {
    if (!isAllowedAdmin) return;
    setDbError("");
    const unsubInq = subscribeInquiries(setInquiries, (err) => setDbError(err.message));
    const unsubProj = subscribeProjects(setProjects, (err) => setDbError(err.message));
    void fetchQuantXplore().then((res) => {
      setChannel(res.channel);
      setVideos(res.videos);
    });
    return () => {
      unsubInq();
      unsubProj();
    };
  }, [isAllowedAdmin]);

  async function handleGoogleLogin() {
    setAuthError("");
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError("Firebase is not configured.");
      return;
    }
    try {
      await signInWithPopup(auth, createGoogleProvider());
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Google sign-in failed.");
    }
  }

  async function handleEmailLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError("");
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError("Firebase is not configured.");
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid credentials.");
    }
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      await seedInitialPortfolioData();
      const res = await fetchQuantXplore();
      setChannel(res.channel);
      setVideos(res.videos);
      toast.success("Seeded projects and QuantXplore data into Firestore.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Seed failed.");
    } finally {
      setSeeding(false);
    }
  }

  async function handleAddProject(e: FormEvent) {
    e.preventDefault();
    try {
      await saveProject({
        id:
          newProj.id ||
          newProj.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
        title: newProj.title,
        category: newProj.category,
        year: newProj.year,
        status: newProj.status,
        summary: newProj.summary,
        points: newProj.points
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        tags: newProj.tags
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        ...(newProj.href.trim()
          ? { href: newProj.href.trim(), linkLabel: newProj.linkLabel.trim() || "Open" }
          : {}),
        ...(newProj.repoUrl.trim() ? { repoUrl: newProj.repoUrl.trim(), repoLabel: "GitHub" } : {}),
        featured: true,
        order: Number.isFinite(Number(newProj.order)) ? Number(newProj.order) : 10,
      });
      toast.success("Project saved to Firestore.");
      setNewProj({
        id: "",
        title: "",
        category: "WEB PROJECT",
        year: "2026",
        status: "Live",
        summary: "",
        points: "",
        tags: "",
        href: "",
        linkLabel: "Open App",
        repoUrl: "",
        order: projects.length + 1,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save project.");
    }
  }

  async function handleSaveChannel(e: FormEvent) {
    e.preventDefault();
    try {
      await saveChannelInfo(channel);
      toast.success("QuantXplore channel updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save channel info.");
    }
  }

  async function handleAddVideo(e: FormEvent) {
    e.preventDefault();
    try {
      const id =
        newVid.id.trim() ||
        newVid.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      await saveYouTubeVideo({
        id,
        title: newVid.title,
        url: newVid.url,
        description: newVid.description,
        ...(newVid.topic.trim() ? { topic: newVid.topic.trim() } : {}),
        ...(newVid.duration.trim() ? { duration: newVid.duration.trim() } : {}),
        ...(newVid.publishedAt.trim() ? { publishedAt: newVid.publishedAt.trim() } : {}),
        ...(newVid.status.trim() ? { status: newVid.status.trim() } : {}),
        ...(newVid.thumbnailUrl.trim() ? { thumbnailUrl: newVid.thumbnailUrl.trim() } : {}),
        order: Number.isFinite(Number(newVid.order)) ? Number(newVid.order) : videos.length + 1,
      });
      const res = await fetchQuantXplore();
      setVideos(res.videos);
      toast.success("Video saved.");
      setNewVid({
        id: "",
        title: "",
        url: "",
        description: "",
        topic: "",
        duration: "",
        publishedAt: "",
        status: "Published",
        thumbnailUrl: "",
        order: videos.length + 2,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save video.");
    }
  }

  const inputCls =
    "w-full rounded-xl border border-border bg-secondary/50 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary";

  if (!configured) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-16">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={16} /> Back to Asai
        </Link>
        <div className="rounded-2xl border border-border bg-card p-8">
          <p className="eyebrow">Asai Studio</p>
          <h1 className="font-display mt-3 text-4xl">Firebase Not Configured</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Add the <code>VITE_FIREBASE_*</code> environment variables for{" "}
            <code>asai-portfolio-2026</code> to unlock the Admin Studio.
          </p>
        </div>
      </main>
    );
  }

  if (!authReady) {
    return (
      <main className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading Asai Admin Studio…
      </main>
    );
  }

  if (!user || !isAllowedAdmin) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={16} /> Back to Asai
        </Link>
        <div className="rounded-2xl border border-border bg-card p-8">
          <p className="eyebrow">Asai Studio · Firebase Auth</p>
          <h1 className="font-display mt-2 text-5xl">Admin Login</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Restricted strictly to verified admin <code>{ADMIN_EMAIL}</code>.
          </p>
          {user && !isAllowedAdmin && (
            <div className="mt-4 rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive">
              Signed in as {user.email} (verified: {String(user.emailVerified)}), which is not the
              authorized admin account.
              <button
                type="button"
                className="mt-2 block underline"
                onClick={() => void signOut(getFirebaseAuth()!)}
              >
                Sign out
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => void handleGoogleLogin()}
            className="mt-6 w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
          </div>
          <form onSubmit={(e) => void handleEmailLogin(e)} className="space-y-3">
            <input
              type="email"
              className={inputCls}
              placeholder="Admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              className={inputCls}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="submit"
              className="w-full rounded-full border border-border px-5 py-2.5 text-sm font-medium hover:bg-accent"
            >
              Sign in with Email
            </button>
          </form>
          {authError && <p className="mt-4 text-xs text-destructive">{authError}</p>}
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="font-display text-3xl">
              Asai<span className="text-primary">.</span>
            </Link>
            <span className="rounded-full border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Admin Studio · asai-portfolio-2026
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={seeding}
              onClick={() => void handleSeed()}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-medium hover:bg-accent"
            >
              <Database size={14} /> {seeding ? "Seeding…" : "Seed Initial Data"}
            </button>
            <button
              type="button"
              onClick={() => void signOut(getFirebaseAuth()!)}
              className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-xs font-medium hover:bg-accent"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {dbError && (
          <div className="mb-6 rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            Firestore error: {dbError}
          </div>
        )}

        <div className="mb-8 flex flex-wrap gap-2">
          {(
            [
              ["inquiries", `Inquiries (${inquiries.length})`, Mail],
              ["projects", `Projects (${projects.length})`, RefreshCw],
              ["quantxplore", `QuantXplore (${videos.length} videos)`, Youtube],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition ${
                tab === key
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {tab === "inquiries" && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                No inquiries saved in Firestore yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <article key={inq.id} className="rounded-2xl border border-border bg-card p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
                        {inq.status}
                        {inq.createdAt ? ` · ${inq.createdAt.toLocaleString()}` : ""}
                      </span>
                      <h2 className="mt-1 text-xl font-semibold">{inq.subject}</h2>
                      <p className="text-sm text-muted-foreground">
                        {inq.name} ·{" "}
                        <a className="underline" href={`mailto:${inq.email}`}>
                          {inq.email}
                        </a>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {(["new", "read", "replied", "archived"] as InquiryStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => void updateInquiry(inq.id, { status: st })}
                          className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase ${
                            inq.status === st
                              ? "bg-primary text-primary-foreground"
                              : "border border-border text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                      <button
                        type="button"
                        aria-label={`Delete inquiry from ${inq.name}`}
                        onClick={() => void deleteInquiry(inq.id)}
                        className="rounded-full border border-border p-2 text-muted-foreground hover:border-destructive hover:text-destructive"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                    {inq.message}
                  </p>
                </article>
              ))
            )}
          </div>
        )}

        {tab === "projects" && (
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div className="space-y-4">
              {projects.map((p) => (
                <article key={p.id} className="rounded-2xl border border-border bg-card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-muted-foreground">
                        #{p.order} · {p.category} · {p.year} · {p.status}
                      </span>
                      <h3 className="mt-1 text-lg font-semibold">{p.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{p.summary}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${p.title}`}
                      onClick={() => void deleteProject(p.id)}
                      className="rounded-full border border-border p-2 text-muted-foreground hover:border-destructive hover:text-destructive"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <form
              onSubmit={(e) => void handleAddProject(e)}
              className="h-fit space-y-3 rounded-2xl border border-border bg-card p-6"
            >
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Plus size={18} /> Add / Update Project
              </h2>
              <input
                className={inputCls}
                placeholder="Slug ID (e.g. attendly)"
                value={newProj.id}
                onChange={(e) => setNewProj((p) => ({ ...p, id: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="Title *"
                required
                value={newProj.title}
                onChange={(e) => setNewProj((p) => ({ ...p, title: e.target.value }))}
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  className={inputCls}
                  placeholder="Category"
                  value={newProj.category}
                  onChange={(e) => setNewProj((p) => ({ ...p, category: e.target.value }))}
                />
                <input
                  className={inputCls}
                  placeholder="Year"
                  value={newProj.year}
                  onChange={(e) => setNewProj((p) => ({ ...p, year: e.target.value }))}
                />
                <input
                  className={inputCls}
                  type="number"
                  placeholder="Order"
                  value={newProj.order}
                  onChange={(e) => setNewProj((p) => ({ ...p, order: Number(e.target.value) }))}
                />
              </div>
              <textarea
                className={inputCls}
                rows={3}
                placeholder="Summary *"
                required
                value={newProj.summary}
                onChange={(e) => setNewProj((p) => ({ ...p, summary: e.target.value }))}
              />
              <textarea
                className={inputCls}
                rows={3}
                placeholder="Bullet points (one per line)"
                value={newProj.points}
                onChange={(e) => setNewProj((p) => ({ ...p, points: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="Tags (comma-separated)"
                value={newProj.tags}
                onChange={(e) => setNewProj((p) => ({ ...p, tags: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="Live URL (https://...)"
                value={newProj.href}
                onChange={(e) => setNewProj((p) => ({ ...p, href: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="GitHub Repo URL (optional)"
                value={newProj.repoUrl}
                onChange={(e) => setNewProj((p) => ({ ...p, repoUrl: e.target.value }))}
              />
              <button
                type="submit"
                className="w-full rounded-full bg-primary py-2.5 text-sm font-medium text-primary-foreground"
              >
                Save Project
              </button>
            </form>
          </div>
        )}

        {tab === "quantxplore" && (
          <div className="grid gap-8 lg:grid-cols-2">
            <form
              onSubmit={(e) => void handleSaveChannel(e)}
              className="space-y-3 rounded-2xl border border-border bg-card p-6"
            >
              <h2 className="text-lg font-semibold">Channel Info</h2>
              <input
                className={inputCls}
                placeholder="Channel Name"
                value={channel.name}
                onChange={(e) => setChannel((c) => ({ ...c, name: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="Handle (e.g. @quantxplore)"
                value={channel.handle ?? ""}
                onChange={(e) => setChannel((c) => ({ ...c, handle: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="Channel URL"
                value={channel.url ?? ""}
                onChange={(e) => setChannel((c) => ({ ...c, url: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="Tagline"
                value={channel.tagline}
                onChange={(e) => setChannel((c) => ({ ...c, tagline: e.target.value }))}
              />
              <textarea
                className={inputCls}
                rows={3}
                placeholder="Description"
                value={channel.description}
                onChange={(e) => setChannel((c) => ({ ...c, description: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="Status"
                value={channel.status}
                onChange={(e) => setChannel((c) => ({ ...c, status: e.target.value }))}
              />
              <button
                type="submit"
                className="w-full rounded-full bg-primary py-2.5 text-sm font-medium text-primary-foreground"
              >
                Save Channel Info
              </button>
            </form>

            <form
              onSubmit={(e) => void handleAddVideo(e)}
              className="space-y-3 rounded-2xl border border-border bg-card p-6"
            >
              <h2 className="text-lg font-semibold">Add / Update Short Video</h2>
              <input
                className={inputCls}
                placeholder="Video ID / Slug"
                value={newVid.id}
                onChange={(e) => setNewVid((v) => ({ ...v, id: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="Title *"
                required
                value={newVid.title}
                onChange={(e) => setNewVid((v) => ({ ...v, title: e.target.value }))}
              />
              <input
                className={inputCls}
                placeholder="YouTube URL *"
                required
                value={newVid.url}
                onChange={(e) => setNewVid((v) => ({ ...v, url: e.target.value }))}
              />
              <textarea
                className={inputCls}
                rows={2}
                placeholder="Description"
                value={newVid.description}
                onChange={(e) => setNewVid((v) => ({ ...v, description: e.target.value }))}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  className={inputCls}
                  placeholder="Topic"
                  value={newVid.topic}
                  onChange={(e) => setNewVid((v) => ({ ...v, topic: e.target.value }))}
                />
                <input
                  className={inputCls}
                  placeholder="Duration"
                  value={newVid.duration}
                  onChange={(e) => setNewVid((v) => ({ ...v, duration: e.target.value }))}
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-primary py-2.5 text-sm font-medium text-primary-foreground"
              >
                Save Video
              </button>
              <div className="pt-4 space-y-2">
                {videos.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs"
                  >
                    <span className="truncate">{v.title}</span>
                    <button
                      type="button"
                      onClick={() =>
                        void deleteYouTubeVideo(v.id).then(() =>
                          setVideos((prev) => prev.filter((item) => item.id !== v.id)),
                        )
                      }
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
