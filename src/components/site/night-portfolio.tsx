import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Play, X, Youtube } from "lucide-react";
import { bootNightMotion } from "@/lib/night-motion.js";
import { contact, films, media, projects, tools } from "@/lib/content";
import {
  defaultQuantXploreChannel,
  defaultQuantXploreVideos,
  profile,
  records,
  selectedWork,
  skills,
  type ShippedProject,
  type YouTubeChannelInfo,
  type YouTubeVideoItem,
} from "@/lib/portfolio";
import { fetchProjects, fetchQuantXplore, inquiryInputSchema, submitInquiry } from "@/lib/asai-db";
import { isFirebaseConfigured } from "@/lib/firebase";
import {
  quantxploreCounts,
  quantxploreEpisodes,
  quantxploreMeta,
  type QuantXploreEpisode,
  type QuantXploreFormat,
} from "@/lib/quantxplore-catalog";
import { ToolIcons } from "./tool-icons";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const designCats = Array.from(new Set(projects.map((p) => p.category)));
const nav = [
  ["about", "About"],
  ["projects", "Projects"],
  ["quantxplore", "QuantXplore"],
  ["work", "Reel"],
  ["capabilities", "Capabilities"],
  ["toolkit", "Toolkit"],
] as const;

type PreviewItem = {
  title: string;
  category: string;
  description?: string;
  image: string;
  video?: string;
};

type FormValues = { name: string; email: string; subject: string; message: string };
type FormErrors = Partial<Record<keyof FormValues, string>>;

const Arrow = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export function NightPortfolio() {
  const [shippedProjects, setShippedProjects] = useState<ShippedProject[]>(selectedWork);
  const [channel, setChannel] = useState<YouTubeChannelInfo>(defaultQuantXploreChannel);
  const [ytVideos, setYtVideos] = useState<YouTubeVideoItem[]>(defaultQuantXploreVideos);
  const [preview, setPreview] = useState<PreviewItem | null>(null);
  const [selectedEp, setSelectedEp] = useState<QuantXploreEpisode | null>(null);
  const [qxFormat, setQxFormat] = useState<"all" | QuantXploreFormat>("all");
  const [qxTopic, setQxTopic] = useState<string>("All");
  const [qxQuery, setQxQuery] = useState<string>("");
  const [qxShowAll, setQxShowAll] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);

  // Contact form state (Firestore-backed with mailto fallback)
  const [form, setForm] = useState<FormValues>({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusOk, setStatusOk] = useState("");
  const [statusErr, setStatusErr] = useState("");

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const fail = window.setTimeout(() => {
      if (!root.classList.contains("ready")) root.classList.remove("js");
      root.classList.add("failsafe");
    }, 5500);
    const cleanupMotion = bootNightMotion();
    return () => {
      window.clearTimeout(fail);
      cleanupMotion();
    };
  }, []);

  useEffect(() => {
    let active = true;
    void fetchProjects().then((data) => {
      if (active && data.length > 0) setShippedProjects(data);
    });
    void fetchQuantXplore().then((data) => {
      if (!active) return;
      setChannel(data.channel);
      setYtVideos(data.videos);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!preview && !selectedEp) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreview(null);
        setSelectedEp(null);
      }
    };
    document.body.classList.add("lock");
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("lock");
      window.removeEventListener("keydown", onKey);
    };
  }, [preview, selectedEp]);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusErr(`Copy manually: ${contact.email}`);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusOk("");
    setStatusErr("");

    const parsed = inquiryInputSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: FormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormValues | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      setStatusErr("Please fix the highlighted fields.");
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      if (isFirebaseConfigured()) {
        await submitInquiry(parsed.data);
        setStatusOk("Message saved! Thanks for reaching out — Anmol will reply soon.");
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(parsed.data.subject)}&body=${encodeURIComponent(`${parsed.data.message}\n\n— ${parsed.data.name} (${parsed.data.email})`)}`;
        window.location.href = mailto;
        setStatusOk("Opening your email app with the message ready to send.");
        setForm({ name: "", email: "", subject: "", message: "" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.toLowerCase().includes("permission") || msg.toLowerCase().includes("not been used")) {
        setStatusErr(
          "Cloud Firestore is being activated right now. You can use the 'Open email app' link below in the meantime.",
        );
      } else {
        setStatusErr(
          "Could not save your message right now. Please retry or use the email app link below.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  const qxTopics = ["All", ...Array.from(new Set(quantxploreEpisodes.map((e) => e.topic)))];
  const filteredEpisodes = quantxploreEpisodes.filter((ep) => {
    if (qxFormat !== "all" && ep.format !== qxFormat) return false;
    if (qxTopic !== "All" && ep.topic !== qxTopic) return false;
    if (qxQuery.trim()) {
      const q = qxQuery.trim().toLowerCase();
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.code.toLowerCase().includes(q) ||
        ep.topic.toLowerCase().includes(q) ||
        ep.style.toLowerCase().includes(q)
      );
    }
    return true;
  });
  const visibleEpisodes = qxShowAll ? filteredEpisodes : filteredEpisodes.slice(0, 9);

  const mailtoHref = `mailto:${contact.email}?subject=${encodeURIComponent(form.subject || "Project Inquiry — Asai")}&body=${encodeURIComponent(form.message ? `${form.message}\n\n— ${form.name} (${form.email})` : "")}`;

  return (
    <div className="nref">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div id="loader" aria-hidden="true">
        <div className="ld-in">
          <span className="ld-name" data-text="Asai.">
            Asai.
          </span>
          <i className="ld-rule" />
          <span className="ld-role mono">By Anmol Srivastava · {profile.role}</span>
        </div>
        <span className="ld-count mono">
          <b id="ldNum">000</b>%
        </span>
        <i className="ld-bar" id="ldBar" />
      </div>
      <div className="progress" id="progress" aria-hidden="true" />

      <header className="top" id="top">
        <div className="bar">
          <a className="logo" href="#hero" aria-label="Asai — home">
            Asai<sup>®</sup>
          </a>
          <nav className="nav" aria-label="Main">
            <i className="ind" aria-hidden="true" />
            <ul>
              {nav.map(([id, l]) => (
                <li key={id}>
                  <a href={`#${id}`} data-spy={id}>
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="bar-r">
            <Link
              className="ul mono"
              to="/chat"
              style={{ color: "var(--soft)", marginRight: ".35rem" }}
            >
              AI Chat
            </Link>
            <a className="pill" href="#contact" data-magnet>
              Let’s talk
            </a>
            <button
              className="burger"
              id="burger"
              type="button"
              aria-expanded="false"
              aria-controls="menu"
              aria-label="Open menu"
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden>
        <ul>
          {([["hero", "Home"], ...nav, ["contact", "Contact"]] as const).map(([id, l], i) => (
            <li key={id}>
              <a href={`#${id}`}>
                <span className="mono">{String(i).padStart(2, "0")}</span>
                <span className="m-t">{l}</span>
              </a>
            </li>
          ))}
          <li>
            <Link to="/chat">
              <span className="mono">08</span>
              <span className="m-t">AI Chat</span>
            </Link>
          </li>
        </ul>
        <p className="menu-f mono">Asai · {contact.email}</p>
      </div>

      <main id="main">
        <section className="hero" id="hero" aria-label="Introduction">
          <div className="hero-bg">
            <img
              className="hb-img"
              src={media.portrait}
              alt="Portrait of Anmol Srivastava, founder of Asai"
              fetchPriority="high"
              decoding="async"
            />
            <i className="hb-glow" aria-hidden="true" />
            <i className="hb-orb o1" aria-hidden="true" />
            <i className="hb-orb o2" aria-hidden="true" />
            <i className="hb-orb o3" aria-hidden="true" />
            <i className="hb-orb o4" aria-hidden="true" />
            <i className="hb-shade" aria-hidden="true" />
          </div>
          <div className="wrap">
            <div className="hero-meta mono">
              <span>Asai · {profile.role}</span>
              <span>
                {profile.city} — <time id="clock">--:--</time> IST
              </span>
            </div>
            <h1 aria-label="Asai Studio by Anmol Srivastava">
              <span className="ln a" aria-hidden="true">
                Asai
              </span>
              <span className="ln b" aria-hidden="true">
                Studio.
              </span>
            </h1>
            <div className="hero-grid">
              <div className="hero-copy">
                <p className="lede h-up">{profile.bio}</p>
                <p className="words h-up" aria-label="Builder, Creator, Automator, Designer">
                  <span className="words-in" aria-hidden="true">
                    <b>Builder</b>
                    <b>Creator</b>
                    <b>Automator</b>
                    <b>Designer</b>
                  </span>
                </p>
              </div>
              <div className="hero-act h-up">
                <div className="cta">
                  <a className="btn solid" href="#projects" data-magnet>
                    Explore projects <Arrow />
                  </a>
                  <Link className="btn" to="/chat" data-magnet>
                    Ask Asai AI
                  </Link>
                </div>
                <p className="avail mono">
                  <i aria-hidden="true" />
                  Anmol Srivastava · Open to creative &amp; AI product work
                </p>
              </div>
            </div>
          </div>
          <a className="scroll mono" href="#about" aria-label="Scroll to about">
            <span>Scroll</span>
            <i aria-hidden="true" />
          </a>
        </section>

        <section className="about" id="about" aria-labelledby="about-h">
          <div className="wrap">
            <p className="eyebrow mono" data-reveal>
              <span className="dot" />
              About Asai
            </p>
            <h2 id="about-h" className="sr">
              About Asai and Anmol Srivastava
            </h2>
            <p className="statement" data-scrub>
              Asai is where {profile.name} turns AI ideas into shipped software, automated YouTube
              pipelines, and cinematic design from {profile.city}.
            </p>
            <div className="about-grid">
              <div className="about-txt" data-reveal>
                <p className="mono small">Tools — {tools.map(([n]) => n).join(" · ")}</p>
                <p className="about-links">
                  <a className="ul" href={contact.github} target="_blank" rel="noopener noreferrer">
                    GitHub ↗
                  </a>
                  <a
                    className="ul"
                    href={contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn ↗
                  </a>
                  <Link className="ul" to="/blog">
                    Build Journal →
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="wins" id="projects" aria-labelledby="projects-h">
          <div className="wrap">
            <header className="s-head">
              <p className="eyebrow mono" data-reveal>
                <span className="dot" />
                Recent builds
              </p>
              <h2 id="projects-h" data-split>
                Products <em>shipped</em> by Asai
              </h2>
            </header>
            <div className="proj-grid">
              {shippedProjects.map((proj, idx) => (
                <article className="proj-card" key={proj.id}>
                  <div className="proj-card-head">
                    <span className="mono" style={{ color: "var(--mute)" }}>
                      {String(idx + 1).padStart(2, "0")} · {proj.category} · {proj.year}
                    </span>
                    <span className="proj-status mono">
                      <i aria-hidden="true" />
                      {proj.status}
                    </span>
                  </div>
                  <h3>{proj.title}</h3>
                  <p className="proj-summary">{proj.summary}</p>
                  {proj.points.length > 0 && (
                    <ul className="proj-points">
                      {proj.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  )}
                  <div className="proj-tags">
                    {proj.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  {(proj.href || proj.repoUrl) && (
                    <div className="proj-actions">
                      {proj.href && (
                        <a
                          className="primary-link"
                          href={proj.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {proj.linkLabel ?? "Live App"} <ArrowUpRight size={15} />
                        </a>
                      )}
                      {proj.repoUrl && (
                        <a href={proj.repoUrl} target="_blank" rel="noopener noreferrer">
                          {proj.repoLabel ?? "Source"} <ArrowUpRight size={15} />
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="caps" id="quantxplore" aria-labelledby="qx-h">
          <div className="wrap">
            <header className="s-head">
              <p className="eyebrow mono" data-reveal>
                <span className="dot" />
                QuantXplore Ecosystem
              </p>
              <h2 id="qx-h" data-split>
                Autonomous <em>YouTube Shorts</em>
              </h2>
            </header>
            <div className="qx-shell" data-reveal>
              <div className="qx-head">
                <div>
                  <div className="qx-title-row">
                    <span className="qx-badge mono">
                      <Youtube size={14} /> {channel.name}
                      {channel.handle ? ` · ${channel.handle}` : ""}
                    </span>
                  </div>
                  <h3
                    style={{
                      marginTop: "1rem",
                      fontSize: "clamp(1.7rem, 3.2vw, 2.7rem)",
                      letterSpacing: "-0.04em",
                    }}
                  >
                    {channel.tagline}
                  </h3>
                  <p className="qx-desc">{channel.description}</p>
                  <div className="qx-themes">
                    {channel.themes.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div className="proj-actions" style={{ marginTop: "1.5rem" }}>
                    {channel.url && (
                      <a
                        className="primary-link"
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit {channel.name} <ArrowUpRight size={15} />
                      </a>
                    )}
                    <a
                      href="https://quantxplore-autoscheduler.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open AutoScheduler <ArrowUpRight size={15} />
                    </a>
                  </div>
                </div>
                <dl className="qx-stats">
                  {(channel.stats ?? []).map((st) => (
                    <div className="qx-stat" key={st.label}>
                      <dt className="mono">{st.label}</dt>
                      <dd>{st.value}</dd>
                    </div>
                  ))}
                  {channel.cadence && (
                    <div className="qx-stat">
                      <dt className="mono">Cadence</dt>
                      <dd>{channel.cadence}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {ytVideos.length > 0 && (
                <div className="qx-videos">
                  {ytVideos.map((vid) => (
                    <a
                      className="qx-video"
                      key={vid.id}
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div className="qx-thumb">
                        {vid.thumbnailUrl ? (
                          <img src={vid.thumbnailUrl} alt={vid.title} loading="lazy" />
                        ) : (
                          <Play size={28} style={{ color: "var(--accent)" }} />
                        )}
                      </div>
                      <div className="qx-vid-body">
                        <span className="mono" style={{ color: "var(--mute)", fontSize: ".64rem" }}>
                          {[vid.topic, vid.duration, vid.status].filter(Boolean).join(" · ") ||
                            "Short"}
                        </span>
                        <h4>{vid.title}</h4>
                        {vid.description && <p>{vid.description}</p>}
                        {vid.publishedAt && (
                          <span
                            className="mono"
                            style={{ marginTop: "auto", color: "var(--soft)", fontSize: ".64rem" }}
                          >
                            {vid.publishedAt}
                          </span>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
              )}

              <div className="qx-pipeline">
                <span className="mono">Brand Palette</span>
                <span className="qx-swatches" aria-label="QuantXplore palette">
                  {quantxploreMeta.brandPalette.map((hex) => (
                    <i key={hex} style={{ background: hex }} title={hex} />
                  ))}
                </span>
                <span>· {quantxploreMeta.language}</span>
                <span>· {quantxploreMeta.productionWindow}</span>
              </div>

              <div className="qx-controls">
                <div className="qx-tabs" role="group" aria-label="Filter QuantXplore format">
                  {(
                    [
                      ["all", `All (${quantxploreCounts.total})`],
                      ["short", `Shorts (${quantxploreCounts.shorts})`],
                      ["long", `Long-Form (${quantxploreCounts.longForm})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={qxFormat === key}
                      onClick={() => {
                        setQxFormat(key);
                        setQxShowAll(false);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  className="qx-search"
                  value={qxQuery}
                  onChange={(e) => setQxQuery(e.target.value)}
                  placeholder="Search 52 episodes (e.g. ISRO, Quantum, AI)…"
                  aria-label="Search QuantXplore episodes"
                />
              </div>

              <div className="qx-topic-row" role="group" aria-label="Filter QuantXplore topic">
                {qxTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={qxTopic === topic}
                    onClick={() => {
                      setQxTopic(topic);
                      setQxShowAll(false);
                    }}
                  >
                    {topic}
                  </button>
                ))}
              </div>

              {visibleEpisodes.length > 0 ? (
                <div className="qx-ep-grid">
                  {visibleEpisodes.map((ep) => (
                    <button
                      type="button"
                      key={ep.id}
                      className="qx-ep"
                      onClick={() => setSelectedEp(ep)}
                    >
                      <div className="qx-ep-top">
                        <span className={`qx-ep-code${ep.format === "long" ? " long" : ""}`}>
                          {ep.code}
                        </span>
                        <span className="qx-ep-dur">{ep.duration ?? ep.date}</span>
                      </div>
                      <h4>{ep.title}</h4>
                      <div className="qx-ep-meta">
                        {ep.topic} · {ep.date}
                        <br />
                        {ep.style}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="qx-empty">
                  <span>No episodes match your current filter.</span>
                  <button
                    type="button"
                    className="ul mono"
                    onClick={() => {
                      setQxFormat("all");
                      setQxTopic("All");
                      setQxQuery("");
                    }}
                  >
                    Reset filters
                  </button>
                </div>
              )}

              <div className="qx-more-wrap">
                {filteredEpisodes.length > 9 && (
                  <button type="button" className="btn" onClick={() => setQxShowAll((v) => !v)}>
                    {qxShowAll ? "Show fewer" : `Show all ${filteredEpisodes.length} episodes`}
                  </button>
                )}
                <Link className="ul mono" to="/admin" style={{ color: "var(--mute)" }}>
                  Add live YouTube links in Asai Admin →
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="journey" id="journey" aria-labelledby="journey-h">
          <div className="wrap">
            <header className="s-head">
              <p className="eyebrow mono" data-reveal>
                <span className="dot" />
                Journey
              </p>
              <h2 id="journey-h" data-split>
                Education <em>(&amp;)</em> the work so far
              </h2>
            </header>
            <ol className="steps" id="steps">
              <i className="rail" aria-hidden="true">
                <b id="railFill" />
              </i>
              {records.map((r) => (
                <li className="step" data-reveal key={r.title}>
                  <div className="when">
                    <span className="yr" aria-hidden="true">
                      {/^\d{4}$/.test(r.date) ? `’${r.date.slice(2)}` : "—"}
                    </span>
                    <span className="mono">{r.date}</span>
                  </div>
                  <div className="what">
                    <h3>{r.title}</h3>
                    <p className="org">
                      <span>{r.detail}</span>
                    </p>
                    <p className="cap">{r.label}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="work" id="work" aria-labelledby="work-h">
          <div className="wrap">
            <header className="s-head">
              <p className="eyebrow mono" data-reveal>
                <span className="dot" />
                The creative reel
              </p>
              <h2 id="work-h" data-split>
                Designed, produced <em>&amp;</em> shipped
              </h2>
            </header>
            <div className="filters" role="group" aria-label="Filter work by category" data-reveal>
              <button type="button" aria-pressed="true" data-filter="all">
                All
              </button>
              {designCats.map((c) => (
                <button key={c} type="button" aria-pressed="false" data-filter={slug(c)}>
                  {c}
                </button>
              ))}
            </div>
            <div className="grid" id="grid">
              {projects.map((p, i) => (
                <article className="card" data-cat={slug(p.category)} key={p.slug}>
                  <button
                    type="button"
                    className="media media-btn"
                    data-cursor={p.video ? "Play" : "View"}
                    aria-label={p.video ? `Play ${p.title}` : `View ${p.title}`}
                    onClick={() => {
                      const nextPreview: PreviewItem = {
                        title: p.title,
                        category: p.category,
                        description: p.overview,
                        image: p.image,
                      };
                      if (p.video) nextPreview.video = p.video;
                      setPreview(nextPreview);
                    }}
                  >
                    <img src={p.image} alt={p.alt} loading="lazy" decoding="async" data-parallax />
                    <span className="idx mono">{String(i + 1).padStart(2, "0")}</span>
                  </button>
                  <div className="c-body">
                    <div className="c-top">
                      <span className="badge mono">
                        <i aria-hidden="true" />
                        {p.category}
                      </span>
                    </div>
                    <h3>
                      <button
                        type="button"
                        className="card-title-btn"
                        onClick={() => {
                          const nextPreview: PreviewItem = {
                            title: p.title,
                            category: p.category,
                            description: p.overview,
                            image: p.image,
                          };
                          if (p.video) nextPreview.video = p.video;
                          setPreview(nextPreview);
                        }}
                      >
                        {p.title}
                      </button>
                    </h3>
                    <p className="desc">{p.overview}</p>
                    <div className="c-links">
                      <button
                        type="button"
                        className="ul"
                        style={{
                          padding: ".5rem 1rem",
                          border: "1px solid var(--line)",
                          borderRadius: "999px",
                          fontSize: ".85rem",
                          color: "var(--ink)",
                        }}
                        onClick={() => {
                          const nextPreview: PreviewItem = {
                            title: p.title,
                            category: p.category,
                            description: p.overview,
                            image: p.image,
                          };
                          if (p.video) nextPreview.video = p.video;
                          setPreview(nextPreview);
                        }}
                      >
                        {p.video ? "Play preview ▶" : "View full size ↗"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="films-sub">
              <div className="films-sub-head">
                <div>
                  <p className="mono" style={{ color: "var(--accent)", marginBottom: ".4rem" }}>
                    Video / Motion
                  </p>
                  <h3>Work in motion</h3>
                </div>
                <span className="mono" style={{ color: "var(--mute)" }}>
                  03 / Self-hosted reels
                </span>
              </div>
              <div className="films-grid">
                {films.map((film) => (
                  <button
                    type="button"
                    className="film-card"
                    key={film.title}
                    onClick={() =>
                      setPreview({
                        title: film.title,
                        category: film.category,
                        image: film.poster,
                        video: film.src,
                      })
                    }
                  >
                    <div className="film-media">
                      <img src={film.poster} alt={film.title} loading="lazy" />
                      <span className="film-play" aria-hidden="true">
                        <Play size={16} fill="currentColor" />
                      </span>
                    </div>
                    <div className="film-info">
                      <span className="mono">{film.category}</span>
                      <h4>{film.title}</h4>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="caps" id="capabilities" aria-labelledby="caps-h">
          <div className="wrap">
            <header className="s-head">
              <p className="eyebrow mono" data-reveal>
                <span className="dot" />
                Capabilities
              </p>
              <h2 id="caps-h" data-split>
                What I <em>work with</em>
              </h2>
            </header>
            <ul className="cap-list">
              {skills.map((s, i) => (
                <li className="cap-row" data-reveal key={s.label}>
                  <span className="mono n">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{s.label.split("/ ")[1]}</h3>
                  <p>{s.items.join(", ")}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="caps" id="toolkit" aria-labelledby="tk-h">
          <div className="wrap">
            <header className="s-head">
              <p className="eyebrow mono" data-reveal>
                <span className="dot" />
                Toolkit
              </p>
              <h2 id="tk-h" data-split>
                Tools <em>I create with</em>
              </h2>
            </header>
            <ToolIcons />
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-h">
          <div className="wrap">
            <p className="eyebrow mono" data-reveal>
              <span className="dot" />
              Contact · Hire · Collaborate
            </p>
            <h2 id="contact-h" data-split>
              Let’s build something <em>worth shipping.</em>
            </h2>
            <div className="c-grid">
              <div className="c-left">
                <p className="c-lede">
                  Messages go directly into Asai’s Firebase Firestore inbox so nothing gets lost.
                </p>
                <div className="mail-row">
                  <a className="c-mail" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                  <button
                    className="copy mono"
                    id="copyMail"
                    type="button"
                    aria-live="polite"
                    onClick={() => void handleCopyEmail()}
                  >
                    {copied ? "Copied ✓" : "Copy"}
                  </button>
                </div>
                <dl className="c-list">
                  <div>
                    <dt className="mono">Studio</dt>
                    <dd>Asai · by {profile.name}</dd>
                  </div>
                  <div>
                    <dt className="mono">Location</dt>
                    <dd>{profile.city} · Remote</dd>
                  </div>
                </dl>
                <div className="soc">
                  <a className="ul" href={contact.github} target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                  <a
                    className="ul"
                    href={contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn
                  </a>
                  <Link className="ul" to="/chat">
                    AI Chat
                  </Link>
                  <a className="ul" href={`mailto:${contact.email}`}>
                    Email
                  </a>
                </div>
              </div>
              <form
                id="contactForm"
                className="c-form"
                data-reveal
                noValidate
                onSubmit={(e) => void handleSubmit(e)}
                aria-label="Asai contact form"
              >
                <div className="row">
                  <div className={`f${errors.name ? " bad" : ""}`}>
                    <label htmlFor="cf-name">Name</label>
                    <input
                      id="cf-name"
                      name="name"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      aria-invalid={Boolean(errors.name)}
                      required
                    />
                    <div className="err" aria-live="polite">
                      {errors.name ?? ""}
                    </div>
                  </div>
                  <div className={`f${errors.email ? " bad" : ""}`}>
                    <label htmlFor="cf-email">Email</label>
                    <input
                      id="cf-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      aria-invalid={Boolean(errors.email)}
                      required
                    />
                    <div className="err" aria-live="polite">
                      {errors.email ?? ""}
                    </div>
                  </div>
                </div>
                <div className={`f${errors.subject ? " bad" : ""}`}>
                  <label htmlFor="cf-subject">Subject</label>
                  <input
                    id="cf-subject"
                    name="subject"
                    value={form.subject}
                    onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                    aria-invalid={Boolean(errors.subject)}
                    required
                  />
                  <div className="err" aria-live="polite">
                    {errors.subject ?? ""}
                  </div>
                </div>
                <div className={`f${errors.message ? " bad" : ""}`}>
                  <label htmlFor="cf-message">Message</label>
                  <textarea
                    id="cf-message"
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    aria-invalid={Boolean(errors.message)}
                    required
                  />
                  <div className="err" aria-live="polite">
                    {errors.message ?? ""}
                  </div>
                </div>
                <div className="form-actions">
                  <button className="btn solid" type="submit" disabled={submitting} data-magnet>
                    {submitting ? "Sending…" : "Send message"} <Arrow />
                  </button>
                  <a className="mailto-fallback ul" href={mailtoHref}>
                    Open email app instead ↗
                  </a>
                </div>
                {statusOk && (
                  <div className="status" role="status">
                    {statusOk}
                  </div>
                )}
                {statusErr && (
                  <div className="status bad" role="alert">
                    {statusErr}
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="f-grid">
            <nav aria-label="Footer">
              <h2 className="mono">Navigate</h2>
              <ul>
                {nav.map(([id, l]) => (
                  <li key={id}>
                    <a href={`#${id}`}>{l}</a>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <h2 className="mono">Studio</h2>
              <ul>
                <li>
                  <Link to="/chat">AI Assistant</Link>
                </li>
                <li>
                  <Link to="/blog">Journal</Link>
                </li>
                <li>
                  <Link to="/admin">Admin Studio</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="mono">Legal &amp; Links</h2>
              <ul>
                <li>
                  <a href={contact.github} target="_blank" rel="noopener noreferrer">
                    GitHub ↗
                  </a>
                </li>
                <li>
                  <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn ↗
                  </a>
                </li>
                <li>
                  <Link to="/privacy">Privacy</Link>
                </li>
                <li>
                  <Link to="/terms">Terms</Link>
                </li>
              </ul>
            </div>
            <a className="to-top mono" href="#hero">
              Back to top ↑
            </a>
          </div>
          <p className="wordmark" aria-hidden="true">
            Asai.
          </p>
          <div className="f-bottom mono">
            <span>
              © <span id="year">2026</span> Asai · Anmol Srivastava.
            </span>
            <span>{profile.role}</span>
          </div>
        </div>
      </footer>

      <Link to="/chat" className="chat-fab" aria-label="Open Asai AI Chat">
        <i aria-hidden="true" />
        Asai AI
      </Link>

      {preview && (
        <div
          className="asai-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={preview.title}
          onClick={() => setPreview(null)}
        >
          <div className="asai-modal" onClick={(e) => e.stopPropagation()}>
            <div className="asai-modal-head">
              <div>
                <span className="mono" style={{ color: "var(--accent)", fontSize: ".68rem" }}>
                  {preview.category}
                </span>
                <h3>{preview.title}</h3>
              </div>
              <button
                type="button"
                className="asai-modal-close"
                aria-label="Close preview"
                onClick={() => setPreview(null)}
              >
                <X size={18} />
              </button>
            </div>
            {preview.video ? (
              <video
                src={preview.video}
                poster={preview.image}
                controls
                autoPlay
                playsInline
                preload="metadata"
              />
            ) : (
              <img src={preview.image} alt={preview.title} />
            )}
            {preview.description && <p className="asai-modal-desc">{preview.description}</p>}
          </div>
        </div>
      )}

      {selectedEp && (
        <div
          className="asai-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedEp.title}
          onClick={() => setSelectedEp(null)}
        >
          <div className="asai-modal" onClick={(e) => e.stopPropagation()}>
            <div className="asai-modal-head">
              <div>
                <span className={`qx-ep-code${selectedEp.format === "long" ? " long" : ""}`}>
                  {selectedEp.code} ·{" "}
                  {selectedEp.format === "long" ? "LONG-FORM 16:9" : "SHORT 9:16"}
                </span>
                <h3 style={{ marginTop: ".65rem" }}>{selectedEp.title}</h3>
              </div>
              <button
                type="button"
                className="asai-modal-close"
                aria-label="Close episode details"
                onClick={() => setSelectedEp(null)}
              >
                <X size={18} />
              </button>
            </div>
            {selectedEp.description && <p className="asai-modal-desc">{selectedEp.description}</p>}
            <dl className="qx-ep-meta-list">
              <div>
                <dt className="mono">Topic</dt>
                <dd>{selectedEp.topic}</dd>
              </div>
              <div>
                <dt className="mono">Date</dt>
                <dd>{selectedEp.date}</dd>
              </div>
              <div>
                <dt className="mono">Specs</dt>
                <dd>
                  {selectedEp.resolution}
                  {selectedEp.duration ? ` · ${selectedEp.duration}` : ""}
                </dd>
              </div>
              <div>
                <dt className="mono">Style</dt>
                <dd>{selectedEp.style}</dd>
              </div>
              {selectedEp.voice && (
                <div>
                  <dt className="mono">Voice</dt>
                  <dd>{selectedEp.voice}</dd>
                </div>
              )}
              <div>
                <dt className="mono">Status</dt>
                <dd>{selectedEp.status}</dd>
              </div>
            </dl>
            {selectedEp.altTitles && selectedEp.altTitles.length > 0 && (
              <>
                <p
                  className="mono"
                  style={{ marginTop: "1rem", color: "var(--mute)", fontSize: ".65rem" }}
                >
                  Alternative Titles
                </p>
                <ul className="qx-alt-list">
                  {selectedEp.altTitles.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </>
            )}
            {selectedEp.hashtags && selectedEp.hashtags.length > 0 && (
              <div className="qx-hashtags">
                {selectedEp.hashtags.map((h) => (
                  <span key={h}>{h}</span>
                ))}
              </div>
            )}
            {selectedEp.sourceNote && (
              <p
                className="mono"
                style={{ marginTop: "1rem", color: "var(--mute)", fontSize: ".66rem" }}
              >
                Source: {selectedEp.sourceNote}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
