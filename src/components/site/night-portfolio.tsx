import { useEffect } from "react";
import { bootNightMotion } from "@/lib/night-motion.js";
import { contact, media, projects, tools } from "@/lib/content";
import { ToolIcons } from "./tool-icons";
import { profile, records, selectedWork, skills } from "@/lib/portfolio";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const designCats = Array.from(new Set(projects.map((p) => p.category)));
const nav = [["about", "About"], ["journey", "Journey"], ["work", "Work"], ["capabilities", "Capabilities"], ["toolkit", "Toolkit"], ["projects", "Projects"]] as const;
const Arrow = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>);

export function NightPortfolio() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const fail = setTimeout(() => { if (!root.classList.contains("ready")) root.classList.remove("js"); root.classList.add("failsafe"); }, 6000);
    bootNightMotion(contact.email);
    return () => { clearTimeout(fail); root.classList.remove("js", "ready", "booted", "failsafe"); document.body.classList.remove("lock"); document.querySelectorAll(".cursor").forEach((c) => c.remove()); };
  }, []);

  return (
    <div className="nref">
      <a className="skip" href="#main">Skip to content</a>
      <div id="loader" aria-hidden="true">
        <div className="ld-in"><span className="ld-name" data-text="Anmol Srivastava.">Anmol Srivastava.</span><i className="ld-rule" /><span className="ld-role mono">{profile.role}</span></div>
        <span className="ld-count mono"><b id="ldNum">000</b>%</span><i className="ld-bar" id="ldBar" />
      </div>
      <div className="progress" id="progress" aria-hidden="true" />

      <header className="top" id="top"><div className="bar">
        <a className="logo" href="#hero" aria-label="Anmol Srivastava — home">Anmol<sup>®</sup></a>
        <nav className="nav" aria-label="Main"><i className="ind" aria-hidden="true" /><ul>{nav.map(([id, l]) => <li key={id}><a href={`#${id}`} data-spy={id}>{l}</a></li>)}</ul></nav>
        <div className="bar-r"><a className="pill" href="#contact" data-magnet>Let’s talk</a><button className="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span /><span /></button></div>
      </div></header>

      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden>
        <ul>{[["hero", "Home"], ...nav, ["contact", "Contact"]].map(([id, l], i) => <li key={id}><a href={`#${id}`}><span className="mono">{String(i).padStart(2, "0")}</span><span className="m-t">{l}</span></a></li>)}</ul>
        <p className="menu-f mono">{contact.email}</p>
      </div>

      <main id="main">
        <section className="hero" id="hero" aria-label="Introduction">
          <div className="hero-bg">
            <img className="hb-img" src={media.portrait} alt="Portrait of Anmol Srivastava" fetchPriority="high" decoding="async" />
            <i className="hb-glow" aria-hidden="true" /><i className="hb-orb o1" aria-hidden="true" /><i className="hb-orb o2" aria-hidden="true" /><i className="hb-orb o3" aria-hidden="true" /><i className="hb-orb o4" aria-hidden="true" /><i className="hb-shade" aria-hidden="true" />
          </div>
          <div className="wrap">
            <div className="hero-meta mono"><span>{profile.role}</span><span>{profile.city} — <time id="clock">--:--</time> IST</span></div>
            <h1 aria-label="Anmol Srivastava"><span className="ln a" aria-hidden="true">Anmol</span><span className="ln b" aria-hidden="true">Srivastava.</span></h1>
            <div className="hero-grid">
              <div className="hero-copy">
                <p className="lede h-up">{profile.bio}</p>
                <p className="words h-up" aria-label="Designer, Creator, Automator, Student"><span className="words-in" aria-hidden="true"><b>Designer</b><b>Creator</b><b>Automator</b><b>Student</b></span></p>
              </div>
              <div className="hero-act h-up">
                <div className="cta"><a className="btn solid" href="#work" data-magnet>Explore my work <Arrow /></a><a className="btn" href="#contact" data-magnet>Let’s connect</a></div>
                <p className="avail mono"><i aria-hidden="true" />Open to creative &amp; automation projects</p>
              </div>
            </div>
          </div>
          <a className="scroll mono" href="#about" aria-label="Scroll to about"><span>Scroll</span><i aria-hidden="true" /></a>
        </section>

        <section className="about" id="about" aria-labelledby="about-h"><div className="wrap">
          <p className="eyebrow mono" data-reveal><span className="dot" />About</p>
          <h2 id="about-h" className="sr">About Anmol</h2>
          <p className="statement" data-scrub>I’m {profile.name}, an {profile.role.replace(/^AI/, "AI")} from {profile.city}. {profile.bio}</p>
          <div className="about-grid"><div className="about-txt" data-reveal>
            <p className="mono small">Tools — {tools.map(([n]) => n).join(" · ")}</p>
            <p className="about-links"><a className="ul" href={contact.site} target="_blank" rel="noopener noreferrer">Old portfolio ↗</a><a className="ul" href={contact.youtube} target="_blank" rel="noopener noreferrer">YouTube ↗</a></p>
          </div></div>
        </div></section>

        <section className="journey" id="journey" aria-labelledby="journey-h"><div className="wrap">
          <header className="s-head"><p className="eyebrow mono" data-reveal><span className="dot" />Journey</p><h2 id="journey-h" data-split>Education <em>(&amp;)</em> the work so far</h2></header>
          <ol className="steps" id="steps"><i className="rail" aria-hidden="true"><b id="railFill" /></i>
            {records.map((r) => (
              <li className="step" data-reveal key={r.title}>
                <div className="when"><span className="yr" aria-hidden="true">{/^\d{4}$/.test(r.date) ? `’${r.date.slice(2)}` : "—"}</span><span className="mono">{r.date}</span></div>
                <div className="what"><h3>{r.title}</h3><p className="org"><span>{r.detail}</span></p><p className="cap">{r.label}</p></div>
              </li>))}
          </ol>
        </div></section>

        <section className="work" id="work" aria-labelledby="work-h"><div className="wrap">
          <header className="s-head"><p className="eyebrow mono" data-reveal><span className="dot" />Selected work</p><h2 id="work-h" data-split>Designed, produced <em>&amp;</em> shipped</h2></header>
          <div className="filters" role="group" aria-label="Filter work by category" data-reveal>
            <button type="button" aria-pressed="true" data-filter="all">All</button>
            {designCats.map((c) => <button key={c} type="button" aria-pressed="false" data-filter={slug(c)}>{c}</button>)}
          </div>
          <div className="grid" id="grid">
            {projects.map((p, i) => (
              <article className="card" data-cat={slug(p.category)} key={p.slug}>
                <a className="media" href={p.video ?? p.image} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" data-cursor={p.video ? "Play" : "View"}><img src={p.image} alt="" loading="lazy" decoding="async" data-parallax /><span className="idx mono">{String(i + 1).padStart(2, "0")}</span></a>
                <div className="c-body">
                  <div className="c-top"><span className="badge mono"><i aria-hidden="true" />{p.category}</span></div>
                  <h3><a href={p.video ?? p.image} target="_blank" rel="noopener noreferrer">{p.title}</a></h3>
                  <p className="desc">{p.overview}</p>
                  <div className="c-links"><a className="ul" href={p.video ?? p.image} target="_blank" rel="noopener noreferrer">{p.video ? "Watch ↗" : "Open full size ↗"}</a></div>
                </div>
              </article>))}
          </div>
        </div></section>

        <section className="caps" id="capabilities" aria-labelledby="caps-h"><div className="wrap">
          <header className="s-head"><p className="eyebrow mono" data-reveal><span className="dot" />Capabilities</p><h2 id="caps-h" data-split>What I <em>work with</em></h2></header>
          <ul className="cap-list">
            {skills.map((s, i) => <li className="cap-row" data-reveal key={s.label}><span className="mono n">{String(i + 1).padStart(2, "0")}</span><h3>{s.label.split("/ ")[1]}</h3><p>{s.items.join(", ")}</p></li>)}
          </ul>
        </div></section>

        <section className="caps" id="toolkit" aria-labelledby="tk-h"><div className="wrap">
          <header className="s-head"><p className="eyebrow mono" data-reveal><span className="dot" />Toolkit</p><h2 id="tk-h" data-split>Tools <em>I create with</em></h2></header>
          <ToolIcons />
        </div></section>

        <section className="wins" id="projects" aria-labelledby="wins-h"><div className="wrap">
          <header className="s-head"><p className="eyebrow mono" data-reveal><span className="dot" />Projects</p><h2 id="wins-h" data-split>Builds <em>&amp;</em> experiments</h2></header>
          <ul className="win-list">
            {selectedWork.map((w) => <li className="win" data-reveal key={w.title}><span className="mono yr">{w.category.split(" / ")[1] ?? "—"}</span><div className="w-t"><h3>{w.href ? <a className="ul" href={w.href} target="_blank" rel="noopener noreferrer">{w.title} ↗</a> : w.title}</h3><span className="mono v">{w.category.split(" / ")[0]}</span></div><p>{w.summary}</p></li>)}
          </ul>
        </div></section>

        <section className="contact" id="contact" aria-labelledby="contact-h"><div className="wrap">
          <p className="eyebrow mono" data-reveal><span className="dot" />Contact · Hire · Collaborate</p>
          <h2 id="contact-h" data-split>Let’s create something <em>worth watching.</em></h2>
          <div className="c-grid"><div className="c-left">
            <p className="c-lede">Open to creative and automation projects. If you have one, I want to hear about it.</p>
            <div className="mail-row"><a className="c-mail" href={`mailto:${contact.email}`}>{contact.email}</a><button className="copy mono" id="copyMail" type="button" aria-live="polite">Copy</button></div>
            <dl className="c-list"><div><dt className="mono">Location</dt><dd>{profile.city} · Remote</dd></div></dl>
            <div className="soc"><a className="ul" href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a><a className="ul" href={contact.youtube} target="_blank" rel="noopener noreferrer">YouTube</a><a className="ul" href={`mailto:${contact.email}`}>Email</a></div>
          </div>
          <form id="contactForm" className="c-form" data-reveal noValidate aria-label="Contact form (opens your email app)">
            <div className="row"><div className="f"><label htmlFor="cf-name">Name</label><input id="cf-name" name="name" autoComplete="name" required /><div className="err" aria-live="polite" /></div>
              <div className="f"><label htmlFor="cf-email">Email</label><input id="cf-email" name="email" type="email" autoComplete="email" required /><div className="err" aria-live="polite" /></div></div>
            <div className="f"><label htmlFor="cf-subject">Subject</label><input id="cf-subject" name="subject" required /><div className="err" aria-live="polite" /></div>
            <div className="f"><label htmlFor="cf-message">Message</label><textarea id="cf-message" name="message" rows={4} required /><div className="err" aria-live="polite" /></div>
            <button className="btn solid" type="submit" data-magnet>Send via email <Arrow /></button>
            <p className="note mono" />
            <div className="status" id="formOk" role="status" hidden>Your email app should open with the message ready to send.</div>
            <div className="status bad" id="formBad" role="alert" hidden />
          </form>
        </div></div></section>
      </main>

      <footer className="foot"><div className="wrap">
        <div className="f-grid">
          <nav aria-label="Footer"><h2 className="mono">Navigate</h2><ul>{nav.map(([id, l]) => <li key={id}><a href={`#${id}`}>{l}</a></li>)}</ul></nav>
          <div><h2 className="mono">Elsewhere</h2><ul><li><a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></li><li><a href={contact.youtube} target="_blank" rel="noopener noreferrer">YouTube ↗</a></li></ul></div>
          <div><h2 className="mono">Contact</h2><ul><li><a href={`mailto:${contact.email}`}>Email</a></li></ul></div>
          <a className="to-top mono" href="#hero">Back to top ↑</a>
        </div>
        <p className="wordmark" aria-hidden="true">Anmol<br />Srivastava.</p>
        <div className="f-bottom mono"><span>© <span id="year">2026</span> Anmol Srivastava.</span><span>{profile.role}</span></div>
      </div></footer>
    </div>
  );
}
