"use strict";

(function () {
  const cfg = window.DTQC_CONFIG || {};
  const q = (id) => document.getElementById(id);

  /* ---------- links from config ---------- */
  const discord = cfg.discord || "#";
  ["discordBtn", "navDiscord", "navDiscordDesk", "aboutDiscord", "ctaDiscord", "footDiscord"].forEach((id) => {
    const el = q(id);
    if (el) el.href = discord;
  });
  const tebex = cfg.tebex || "#";
  ["tebexBtn", "footTebex"].forEach((id) => {
    const el = q(id);
    if (el) el.href = tebex;
  });
  q("year").textContent = new Date().getFullYear();

  /* ---------- connect links ---------- */
  const code = (cfg.cfxCode || "").trim();
  const connectCode = q("connectCode");
  const joinCode = q("joinCode");

  function buildConnect() {
    if (code) {
      connectCode.textContent = "fivem://connect/cfx.re/join/" + code;
      joinCode.textContent = "cfx.re/join/" + code;
      return "fivem://connect/cfx.re/join/" + code;
    }
    connectCode.textContent = "fivem://connect/cfx.re/join/<your-code>";
    joinCode.textContent = "cfx.re/join/<your-code>";
    return cfg.connectUrl || "fivem://connect/cfx.re/join/";
  }
  const connectUrl = buildConnect();

  q("connectBtn").href = connectUrl;
  q("ctaConnect").href = connectUrl;

  /* ---------- copy buttons ---------- */
  const toast = q("toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-on"), 2200);
  }
  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label + " copied");
    } catch (e) {
      const t = document.createElement("textarea");
      t.value = text;
      document.body.appendChild(t);
      t.select();
      try { document.execCommand("copy"); showToast(label + " copied"); }
      catch (err) { showToast("Copy failed. Select the text and copy it by hand."); }
      document.body.removeChild(t);
    }
  }
  const copyBtn = q("copyBtn");
  if (copyBtn) copyBtn.addEventListener("click", () => copy(connectUrl, "Server URL"));
  q("copyCodeBtn").addEventListener("click", () => copy(connectCode.textContent, "fivem URL"));
  q("copyJoinBtn").addEventListener("click", () => copy(joinCode.textContent, "cfx.re link"));

  /* ---------- nav ---------- */
  const nav = q("nav");
  const links = q("navLinks");
  const burger = q("burger");
  const progress = q("progress");

  burger.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      links.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  const navAnchors = Array.from(links.querySelectorAll('a[href^="#"]'));
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle("is-stuck", y > 20);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";

    let current = null;
    for (const s of sections) {
      if (s.offsetTop - 140 <= y) current = s;
    }
    navAnchors.forEach((a) => {
      a.classList.toggle("is-active", current && a.getAttribute("href") === "#" + current.id);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  function runCounter(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    const dur = 1300;
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach((el) => (el.textContent = el.dataset.count + (el.dataset.suffix || "")));
  }

  /* ---------- gallery filter ---------- */
  const chips = document.querySelectorAll(".chip[data-filter]");
  const shots = document.querySelectorAll(".shot");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const cat = chip.dataset.filter;
      chips.forEach((c) => c.classList.toggle("is-active", c === chip));
      shots.forEach((s) => {
        const show = cat === "all" || s.dataset.cat === cat;
        s.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ---------- gallery lightbox ---------- */
  const lightbox = q("lightbox");
  const lbImg = q("lbImg");
  const lbCat = q("lbCat");
  const lbCount = q("lbCount");
  let lbList = [];
  let lbIndex = 0;

  function visibleShots() {
    return Array.from(shots).filter((s) => !s.classList.contains("is-hidden") && s.querySelector("img"));
  }
  function lbShow(idx) {
    if (!lbList.length) return;
    lbIndex = (idx + lbList.length) % lbList.length;
    const fig = lbList[lbIndex];
    const img = fig.querySelector("img");
    const cap = fig.querySelector("figcaption span");
    lbImg.src = img.getAttribute("src");
    lbImg.alt = img.alt || "";
    lbCat.textContent = cap ? cap.textContent : "";
    lbCount.textContent = lbIndex + 1 + " / " + lbList.length;
  }
  function lbOpen(fig) {
    lbList = visibleShots();
    const i = lbList.indexOf(fig);
    lbShow(i < 0 ? 0 : i);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    q("lbClose").focus();
  }
  function lbClose() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    lbImg.src = "";
  }
  shots.forEach((fig) => {
    fig.addEventListener("click", () => lbOpen(fig));
    fig.setAttribute("tabindex", "0");
    fig.setAttribute("role", "button");
    fig.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); lbOpen(fig); }
    });
  });
  q("lbClose").addEventListener("click", lbClose);
  q("lbPrev").addEventListener("click", (e) => { e.stopPropagation(); lbShow(lbIndex - 1); });
  q("lbNext").addEventListener("click", (e) => { e.stopPropagation(); lbShow(lbIndex + 1); });
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lbClose(); });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") lbClose();
    if (e.key === "ArrowRight") lbShow(lbIndex + 1);
    if (e.key === "ArrowLeft") lbShow(lbIndex - 1);
  });
  let touchX = null;
  lightbox.addEventListener("touchstart", (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) < 50) return;
    lbShow(dx < 0 ? lbIndex + 1 : lbIndex - 1);
  }, { passive: true });

  /* ---------- FAQ: one open at a time ---------- */
  const faqItems = document.querySelectorAll(".faq details");
  faqItems.forEach((d) => {
    d.addEventListener("toggle", () => {
      if (d.open) faqItems.forEach((o) => { if (o !== d) o.open = false; });
    });
  });

  /* ---------- live server status ---------- */
  const statusEl = q("liveStatus");
  const playersEl = q("livePlayers");
  const noteEl = q("liveNote");
  const heroPlayers = q("heroPlayers");
  const eyebrowDot = q("eyebrowDot");
  const eyebrowText = q("eyebrowText");
  const fallback = cfg.fallback || { players: 0, max: 64, online: false };

  function paint(s) {
    if (s.online) {
      statusEl.innerHTML = '<span class="pulse"></span> Online';
      eyebrowDot.style.background = "#8fbf7a";
      eyebrowText.textContent = "Server online";
    } else {
      statusEl.innerHTML = '<span class="pulse is-off"></span> Offline';
      eyebrowDot.style.background = "#c9704a";
      eyebrowText.textContent = "Server offline · check back later";
    }
    playersEl.textContent = s.players + " / " + s.max;
    heroPlayers.textContent = String(s.max);
  }

  paint({
    online: !!fallback.online,
    players: fallback.players || 0,
    max: fallback.max || 64
  });

  async function loadLive() {
    if (!code) return;
    try {
      const res = await fetch("https://fivestats.io/api/servers/" + encodeURIComponent(code), {
        headers: { Accept: "application/json" }
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const d = await res.json();
      const players = Number(d.clients) || 0;
      const max = Number(d.sv_maxclients) || fallback.max || 64;
      paint({ online: true, players, max });
      const stamp = d.updated_at ? d.updated_at.replace(" ", "T") + "Z" : "";
      const when = stamp && !isNaN(new Date(stamp)) ? new Date(stamp).toLocaleTimeString() : new Date().toLocaleTimeString();
      if (noteEl) noteEl.textContent = "Live player count · last update " + when;
    } catch (err) {
      if (noteEl) noteEl.textContent = "Live data is not available right now. The numbers above are the last known values.";
    }
  }
  loadLive();
  setInterval(loadLive, 60000);
})();
