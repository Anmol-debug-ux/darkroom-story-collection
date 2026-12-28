// Motion engine for Asai (Anmol Srivastava). Returns a cleanup function for React StrictMode & route transitions.
// @ts-nocheck
export function bootNightMotion() {
  "use strict";

  const root = document.documentElement;
  const ac = new AbortController();
  const { signal } = ac;
  const intervals = [];
  const timeouts = [];
  const observers = [];
  let rafIds = [];
  const trackTimeout = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timeouts.push(id);
    return id;
  };
  const trackInterval = (fn, ms) => {
    const id = setInterval(fn, ms);
    intervals.push(id);
    return id;
  };
  const trackRaf = (fn) => {
    const id = requestAnimationFrame(fn);
    rafIds.push(id);
    return id;
  };
  const restoreSplit = [];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const safe = (fn) => {
    try {
      return fn();
    } catch {
      return null;
    }
  };
  root.classList.add("booted");

  /* ---------- text splitting (reversible on cleanup) ---------- */
  function splitChars(el, cls = "ch") {
    if (!el || el.dataset.splitDone === "1") return;
    const origHtml = el.innerHTML;
    const text = el.textContent || "";
    el.dataset.splitDone = "1";
    restoreSplit.push(() => {
      el.innerHTML = origHtml;
      delete el.dataset.splitDone;
    });
    el.textContent = "";
    let i = 0;
    [...text].forEach((c) => {
      const s = document.createElement("span");
      s.className = cls;
      s.style.setProperty("--i", i++);
      s.textContent = c === " " ? "\u00A0" : c;
      el.append(s);
    });
  }

  function splitNameChars(el, cls) {
    if (!el || el.dataset.splitDone === "1") return;
    const origHtml = el.innerHTML;
    const words = (el.textContent || "").trim().split(/\s+/);
    el.dataset.splitDone = "1";
    restoreSplit.push(() => {
      el.innerHTML = origHtml;
      delete el.dataset.splitDone;
    });
    let i = 0;
    el.textContent = "";
    words.forEach((w, wi) => {
      const wrap = document.createElement("span");
      wrap.className = "ld-w";
      [...w].forEach((c) => {
        const s = document.createElement("span");
        s.className = cls;
        s.style.setProperty("--i", i++);
        s.textContent = c;
        wrap.append(s);
      });
      el.append(wrap);
      if (wi < words.length - 1) el.append(" ");
    });
  }

  function splitWords(el, cls, inner) {
    if (!el || el.dataset.splitDone === "1") return 0;
    const origHtml = el.innerHTML;
    el.dataset.splitDone = "1";
    restoreSplit.push(() => {
      el.innerHTML = origHtml;
      delete el.dataset.splitDone;
    });
    let i = 0;
    const walk = (node) =>
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.append(" ");
              return;
            }
            const w = document.createElement("span");
            w.className = cls;
            if (inner) {
              const s = document.createElement("span");
              s.textContent = part;
              s.style.setProperty("--i", i++);
              w.append(s);
            } else {
              w.textContent = part;
            }
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    walk(el);
    return i;
  }

  $$(".hero h1 .ln").forEach((l) => splitChars(l));
  $$("[data-split]").forEach((h) => {
    h.setAttribute("aria-label", (h.textContent || "").trim().replace(/\s+/g, " "));
    splitWords(h, "sw", true);
    $$(".sw", h).forEach((w) => w.setAttribute("aria-hidden", "true"));
  });
  const statement = $("[data-scrub]");
  if (statement) splitWords(statement, "w", false);
  const sWords = statement ? $$(".w", statement) : [];
  const wordmark = $(".wordmark");
  if (wordmark && wordmark.dataset.splitDone !== "1") {
    const origHtml = wordmark.innerHTML;
    wordmark.dataset.splitDone = "1";
    restoreSplit.push(() => {
      wordmark.innerHTML = origHtml;
      delete wordmark.dataset.splitDone;
    });
    const lines = origHtml
      .split(/<br\s*\/?>/i)
      .map((t) => t.trim())
      .filter(Boolean);
    wordmark.textContent = "";
    lines.forEach((t) => {
      const ln = document.createElement("span");
      ln.className = "ln";
      ln.textContent = t;
      wordmark.append(ln);
      splitChars(ln, "wc");
    });
  }
  $$(".stats .stat").forEach((s, i) => s.style.setProperty("--i", i));
  $$(".menu li").forEach((li, i) => li.style.setProperty("--i", i));

  /* ---------- hero: coordinated entrance ---------- */
  let heroStarted = false;
  let wordTimer = 0;
  function startHero() {
    if (heroStarted || signal.aborted) return;
    heroStarted = true;
    $$(".h-up").forEach((el, i) => el.style.setProperty("--d", 0.62 + i * 0.12 + "s"));
    root.classList.add("ready");
    startWords();
  }
  function startWords() {
    const items = $$(".words b");
    if (!items.length) return;
    let idx = 0;
    items.forEach((el, i) => el.classList.toggle("on", i === 0));
    if (reduced || items.length < 2) return;
    const tick = () => {
      const prev = items[idx];
      idx = (idx + 1) % items.length;
      prev.classList.remove("on");
      prev.classList.add("out");
      items[idx].classList.add("on");
      trackTimeout(() => prev.classList.remove("out"), 900);
    };
    const run = () => {
      clearInterval(wordTimer);
      wordTimer = trackInterval(tick, 2400);
    };
    run();
    document.addEventListener(
      "visibilitychange",
      () => (document.hidden ? clearInterval(wordTimer) : run()),
      { signal },
    );
  }

  /* ---------- loader (cannot get stuck: hard timeout) ---------- */
  const loader = $("#loader");
  const ldNum = $("#ldNum");
  const seen = safe(() => sessionStorage.getItem("asai-seen") === "1") || false;
  let loaderDone = false;
  function finishLoader() {
    if (loaderDone || signal.aborted) return;
    loaderDone = true;
    safe(() => sessionStorage.setItem("asai-seen", "1"));
    document.body.classList.remove("lock");
    if (loader) {
      loader.classList.add("done");
      const kill = () => loader.style.setProperty("display", "none");
      loader.addEventListener("animationend", kill, { once: true, signal });
      trackTimeout(kill, 1400);
    }
    trackTimeout(startHero, loader ? 120 : 0);
  }
  function runLoader() {
    if (!loader || reduced || seen) {
      if (loader) loader.style.setProperty("display", "none");
      finishLoader();
      return;
    }
    document.body.classList.add("lock");
    const nameEl = $(".ld-name", loader);
    if (nameEl) splitNameChars(nameEl, "lc");
    loader.classList.add("split");
    let assetsReady = false;
    let skip = false;
    const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"];
    const onSkip = () => {
      skip = true;
    };
    skipEvents.forEach((ev) => addEventListener(ev, onSkip, { passive: true, once: true, signal }));
    const img = $(".hb-img");
    Promise.all([
      document.fonts && document.fonts.ready,
      img && img.decode ? img.decode().catch(() => {}) : null,
    ]).then(() => {
      assetsReady = true;
    });
    const t0 = performance.now();
    const MIN = 1800;
    const step = (now) => {
      if (loaderDone || signal.aborted) return;
      const t = clamp((now - t0) / MIN, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const p = skip ? 1 : assetsReady ? eased : Math.min(eased, 0.92);
      loader.style.setProperty("--p", p.toFixed(3));
      if (ldNum) ldNum.textContent = String(Math.round(p * 100)).padStart(3, "0");
      if (p >= 1) {
        skipEvents.forEach((ev) => removeEventListener(ev, onSkip));
        return trackTimeout(finishLoader, skip ? 0 : 120);
      }
      trackRaf(step);
    };
    trackRaf(step);
    trackTimeout(finishLoader, 4200);
  }

  /* ---------- clock ---------- */
  const clock = $("#clock");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    });
    const tick = () => {
      clock.textContent = fmt.format(new Date());
    };
    tick();
    trackInterval(tick, 30000);
  }

  /* ---------- nav: indicator, scroll-spy, menu ---------- */
  const top = $("#top");
  const nav = $(".nav");
  const ind = $(".nav .ind");
  const navLinks = $$(".nav a[data-spy]");
  let activeLink = null;
  let hoverLink = null;
  function placeInd() {
    if (!ind) return;
    const t = hoverLink || activeLink;
    if (!t) {
      ind.style.opacity = 0;
      return;
    }
    ind.style.opacity = 1;
    ind.style.width = t.offsetWidth + "px";
    ind.style.translate = t.offsetLeft + "px 0";
  }
  const setHover = (a) => {
    if (a === hoverLink) return;
    hoverLink = a;
    nav && nav.classList.toggle("hov", !!a);
    navLinks.forEach((l) => l.classList.toggle("hv", l === a));
    placeInd();
  };
  if (nav) {
    navLinks.forEach((a) => {
      a.addEventListener(
        "pointerenter",
        (e) => {
          if (e.pointerType !== "touch") setHover(a);
        },
        { signal },
      );
      a.addEventListener(
        "focus",
        () => {
          if (a.matches(":focus-visible")) setHover(a);
        },
        { signal },
      );
      a.addEventListener("blur", () => setHover(null), { signal });
    });
    nav.addEventListener("pointerleave", () => setHover(null), { signal });
  }
  const visibleSections = new Set();
  const spyEls = navLinks.map((a) => document.getElementById(a.dataset.spy)).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (es) => {
        es.forEach((e) =>
          e.isIntersecting ? visibleSections.add(e.target.id) : visibleSections.delete(e.target.id),
        );
        const cur = [...spyEls].reverse().find((s) => visibleSections.has(s.id));
        activeLink = cur ? navLinks.find((a) => a.dataset.spy === cur.id) : null;
        navLinks.forEach((a) => {
          const on = a === activeLink;
          a.classList.toggle("active", on);
          on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
        });
        placeInd();
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    spyEls.forEach((s) => spy.observe(s));
    observers.push(spy);
  }

  const burger = $("#burger");
  const menu = $("#menu");
  let menuOpen = false;
  let lastFocus = null;
  let menuTimer = 0;
  function setMenu(open) {
    if (!menu || !burger || open === menuOpen) return;
    menuOpen = open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    clearTimeout(menuTimer);
    if (open) {
      lastFocus = document.activeElement;
      menu.hidden = false;
      void menu.offsetWidth;
      menu.classList.add("open");
      document.body.classList.add("lock");
      top && top.classList.remove("hide");
      const first = $("a", menu);
      first && trackTimeout(() => first.focus({ preventScroll: true }), 50);
    } else {
      menu.classList.remove("open");
      document.body.classList.remove("lock");
      menuTimer = trackTimeout(
        () => {
          menu.hidden = true;
        },
        reduced ? 0 : 850,
      );
      lastFocus && lastFocus.focus && burger.focus({ preventScroll: true });
    }
  }
  if (burger && menu) {
    burger.addEventListener("click", () => setMenu(!menuOpen), { signal });
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false), { signal }));
    document.addEventListener(
      "keydown",
      (e) => {
        if (!menuOpen) return;
        if (e.key === "Escape") return setMenu(false);
        if (e.key === "Tab") {
          const f = [burger, ...$$("a", menu)];
          const i = f.indexOf(document.activeElement);
          if (e.shiftKey && i <= 0) {
            e.preventDefault();
            f[f.length - 1].focus();
          } else if (!e.shiftKey && i === f.length - 1) {
            e.preventDefault();
            f[0].focus();
          }
        }
      },
      { signal },
    );
  }
  const mqDesktop = matchMedia("(min-width: 861px)");
  mqDesktop.addEventListener("change", (e) => e.matches && setMenu(false), { signal });

  /* ---------- reveals (once) ---------- */
  const revealEls = $$("[data-reveal], [data-split], .card, .wordmark");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    revealEls.forEach((el) => io.observe(el));
    observers.push(io);
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- scroll loop ---------- */
  const progress = $("#progress");
  const rail = $("#railFill");
  const steps = $("#steps");
  const para = reduced ? [] : $$("[data-parallax]");
  const heroBg = $(".hero-bg");
  const winList = $(".win-list");
  const wins = $$(".win");
  function winFx(vh) {
    if (!winList || !wins.length) return;
    if (reduced) {
      winList.style.setProperty("--p", "1");
      wins.forEach((w) => w.classList.add("lit"));
      return;
    }
    const lr = winList.getBoundingClientRect();
    if (lr.bottom < -vh * 0.5 || lr.top > vh * 1.5) return;
    const fy = vh * 0.5;
    winList.style.setProperty("--p", clamp((fy - lr.top) / lr.height, 0, 1).toFixed(4));
    let best = null;
    let bd = Infinity;
    wins.forEach((w) => {
      const r = w.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - fy);
      w.style.setProperty("--f", clamp((d - r.height * 0.5) / (vh * 0.38), 0, 1).toFixed(2));
      w.classList.toggle("lit", r.top + 36 < fy);
      if (d < bd) {
        bd = d;
        best = w;
      }
    });
    wins.forEach((w) => w.classList.toggle("on", w === best && bd < vh * 0.35));
  }
  let ticking = false;
  function onScroll() {
    ticking = false;
    if (signal.aborted) return;
    const y = scrollY;
    const vh = innerHeight;
    const max = root.scrollHeight - vh;
    progress && progress.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : "0");
    root.classList.toggle("scrolled", y > 80);
    if (top) top.classList.toggle("solid", y > 20);
    if (heroBg && !reduced) {
      heroBg.style.setProperty("--hs", clamp(y / (vh * 0.9), 0, 1).toFixed(3));
    }
    if (steps && rail) {
      const r = steps.getBoundingClientRect();
      rail.style.setProperty("--p", clamp((vh * 0.62 - r.top) / r.height, 0, 1).toFixed(4));
    }
    winFx(vh);
    if (sWords.length && !reduced && statement) {
      const r = statement.getBoundingClientRect();
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.38), 0, 1);
      const n = Math.round(p * sWords.length * 1.04);
      sWords.forEach((w, i) => w.classList.toggle("on", i < n));
    }
    para.forEach((img) => {
      const box = img.parentElement.getBoundingClientRect();
      if (box.bottom < -50 || box.top > vh + 50) return;
      const off = box.top + box.height / 2 - vh / 2;
      const m = box.height * 0.045;
      img.style.setProperty("--py", clamp(-off * 0.035, -m, m).toFixed(1) + "px");
    });
  }
  const req = () => {
    if (!ticking) {
      ticking = true;
      trackRaf(onScroll);
    }
  };
  addEventListener("scroll", req, { passive: true, signal });
  addEventListener(
    "resize",
    () => {
      req();
      placeInd();
    },
    { passive: true, signal },
  );
  onScroll();

  /* ---------- contact: glass sheen follows pointer ---------- */
  const glassForm = $(".c-form");
  if (glassForm && fine && !reduced) {
    glassForm.addEventListener(
      "pointermove",
      (e) => {
        const r = glassForm.getBoundingClientRect();
        glassForm.style.setProperty("--gx", (e.clientX - r.left).toFixed(0) + "px");
        glassForm.style.setProperty("--gy", (e.clientY - r.top).toFixed(0) + "px");
        glassForm.classList.add("spot");
      },
      { passive: true, signal },
    );
    glassForm.addEventListener("pointerleave", () => glassForm.classList.remove("spot"), {
      signal,
    });
  }

  /* ---------- hero: pointer-reactive depth ---------- */
  if (heroBg && !reduced && fine) {
    const hero = heroBg.parentElement;
    if (hero) {
      hero.addEventListener(
        "pointermove",
        (e) => {
          const r = hero.getBoundingClientRect();
          heroBg.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
          heroBg.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
        },
        { passive: true, signal },
      );
      hero.addEventListener(
        "pointerleave",
        () => {
          heroBg.style.setProperty("--mx", "0");
          heroBg.style.setProperty("--my", "0");
        },
        { signal },
      );
    }
  }

  /* ---------- gallery filters ---------- */
  const cards = $$(".card");
  const fbs = $$(".filters button");
  const layoutCards = () => {
    const vis = cards.filter((c) => !c.hidden);
    cards.forEach((c) => c.removeAttribute("data-wide"));
    if (vis.length > 1 && vis.length % 2 === 1) vis[vis.length - 1].setAttribute("data-wide", "");
  };
  layoutCards();
  fbs.forEach((b) =>
    b.addEventListener(
      "click",
      () => {
        fbs.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        const f = b.dataset.filter;
        cards.forEach((c) => {
          c.hidden = f !== "all" && !c.dataset.cat.split(" ").includes(f);
        });
        layoutCards();
        req();
      },
      { signal },
    ),
  );

  /* ---------- card spotlight ---------- */
  if (!reduced && fine) {
    cards.forEach((c) =>
      c.addEventListener(
        "pointermove",
        (e) => {
          const r = c.getBoundingClientRect();
          c.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
          c.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
        },
        { passive: true, signal },
      ),
    );
  }

  /* ---------- pointer cursor & magnetic buttons ---------- */
  let bubble = null;
  if (fine && !reduced) {
    bubble = document.createElement("div");
    bubble.className = "cursor";
    bubble.setAttribute("aria-hidden", "true");
    document.body.append(bubble);
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let shown = false;
    const loop = () => {
      if (signal.aborted) return;
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      bubble.style.translate = cx.toFixed(1) + "px " + cy.toFixed(1) + "px";
      raf = shown || Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5 ? trackRaf(loop) : 0;
    };
    $$(".media[data-cursor]").forEach((m) => {
      m.addEventListener(
        "mouseenter",
        (e) => {
          bubble.textContent = m.dataset.cursor;
          tx = cx = e.clientX;
          ty = cy = e.clientY;
          shown = true;
          bubble.classList.add("show");
          if (!raf) raf = trackRaf(loop);
        },
        { signal },
      );
      m.addEventListener(
        "mousemove",
        (e) => {
          tx = e.clientX;
          ty = e.clientY;
        },
        { signal },
      );
      m.addEventListener(
        "mouseleave",
        () => {
          shown = false;
          bubble.classList.remove("show");
        },
        { signal },
      );
    });
    addEventListener(
      "scroll",
      () => {
        if (shown) {
          shown = false;
          bubble.classList.remove("show");
        }
      },
      { passive: true, signal },
    );
    $$("[data-magnet]").forEach((el) => {
      el.addEventListener(
        "mousemove",
        (e) => {
          const r = el.getBoundingClientRect();
          el.style.translate =
            ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) +
            "px " +
            ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) +
            "px";
        },
        { signal },
      );
      el.addEventListener(
        "mouseleave",
        () => {
          el.style.translate = "";
        },
        { signal },
      );
    });
  }

  const yr = $("#year");
  if (yr) yr.textContent = String(new Date().getFullYear());

  runLoader();

  return function cleanup() {
    ac.abort();
    intervals.forEach((id) => clearInterval(id));
    timeouts.forEach((id) => clearTimeout(id));
    rafIds.forEach((id) => cancelAnimationFrame(id));
    rafIds = [];
    observers.forEach((o) => o.disconnect());
    if (bubble) bubble.remove();
    restoreSplit.forEach((fn) => fn());
    document.body.classList.remove("lock");
    root.classList.remove("js", "ready", "booted", "failsafe", "scrolled");
  };
}
