/* ==========================================================================
   AIR SERVICE GZST · «Termostato vivo»  —  JS vanilla, sin dependencias
   ========================================================================== */

/* Número de WhatsApp: ÚNICA constante (formato internacional, sin + ni espacios). */
const WHATSAPP_NUMBER = "526671897735";

(function () {
  "use strict";
  window.__ready = true;

  /* ---------- utilidades ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desk = window.matchMedia("(min-width: 900px)");
  const fine = window.matchMedia("(pointer: fine)");
  const root = document.documentElement;
  const vh = () => window.innerHeight;
  const vw = () => window.innerWidth;

  /* ---------- WhatsApp ---------- */
  const waOn = String(WHATSAPP_NUMBER || "").replace(/\D/g, "").length >= 10;
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  function bindWa() {
    $$("[data-wa]").forEach((a) => {
      if (!waOn) { a.classList.add("is-off"); return; }
      a.setAttribute("href", waUrl(a.dataset.waMsg || "Hola, quiero una cotización."));
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    });
    if (!waOn) {
      const fl = $("#waFloat"); if (fl) fl.classList.add("is-off");
      const fb = $("#formBtn"); if (fb) fb.hidden = true;
    }
  }
  bindWa();

  /* ---------- separar H1 en letras ---------- */
  const h1 = $("#h1");
  const heroStage = $("#heroStage");
  (function splitH1() {
    if (!h1 || reduce.matches) return;
    h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
    let gi = 0;
    function letters(text) {
      const frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span");
        w.className = "hw";
        const chars = Array.from(tok);
        chars.forEach((c, i) => {
          const s = document.createElement("span");
          s.className = "ch";
          s.textContent = c;
          s.setAttribute("aria-hidden", "true");
          s.style.setProperty("--i", i);
          s.style.setProperty("--n", Math.max(chars.length, 2));
          s.style.setProperty("--gi", gi++);
          w.appendChild(s);
        });
        frag.appendChild(w);
      });
      return frag;
    }
    function walk(node) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) n.replaceWith(letters(n.textContent));
        else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    }
    walk(h1);
    if (heroStage) heroStage.classList.add("hero-pre");
  })();

  /* ---------- cargador ---------- */
  const loader = $("#loader");
  let heroStarted = false;
  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    if (!heroStage) return;
    heroStage.classList.remove("hero-pre");
    heroStage.classList.add("hero-go");
    setTimeout(() => heroStage.classList.add("hero-live"), 2200);
  }
  (function runLoader() {
    if (!loader) { startHero(); return; }
    const temp = $("#loaderTemp");
    const t0 = performance.now();
    let opened = false;
    (function tick() {
      if (opened) return;
      const t = clamp((performance.now() - t0) / 1600);
      if (temp) temp.textContent = Math.round(38 - 14 * t) + "°";
      requestAnimationFrame(tick);
    })();
    function open() {
      if (opened) return;
      opened = true;
      if (temp) temp.textContent = "24°";
      loader.classList.add("is-open");
      root.classList.remove("loading");
      setTimeout(startHero, 350);
      setTimeout(() => loader.classList.add("is-gone"), 1100);
    }
    setTimeout(open, 1500);
  })();

  /* ---------- encabezado y menú ---------- */
  const header = $("#header");
  const burger = $("#burger");
  const menu = $("#menu");
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    root.style.overflow = open ? "hidden" : "";
    if (open && header) header.classList.remove("is-hidden");
  }
  if (burger) burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  if (menu) $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  desk.addEventListener && desk.addEventListener("change", () => setMenu(false));

  /* ---------- tomar referencias ---------- */
  const hero = $("#inicio");
  const manifesto = $("#diferencia");
  const manStage = $("#manStage");
  const manText = $("#manText");
  const pillars = $("#pillars");
  const svcSec = $("#servicios");
  const svcPin = $("#svcPin");
  const svcTrack = $("#svcTrack");
  const svcViewport = $("#svcViewport");
  const svcDots = $$("#svcProgress i");
  const svcCards = $$(".svc-card");
  const campo = $("#campo");
  const campoStage = $("#campoStage");
  const campoFrame = $("#campoFrame");
  const procGrid = $("#procGrid");
  const procSteps = $("#procSteps");
  const procLine = $("#procLine");
  const steps = $$(".step");
  const mercury = $("#mercury");
  const closing = $("#cierre");
  const liquidLvl = $("#liquidLvl");
  const railRead = $("#railRead");
  const mRead = $("#thermoReadM");

  /* ---------- manifiesto: dividir en palabras ---------- */
  let words = [];
  (function splitManifesto() {
    if (!manText) return;
    function walk(node, inKw) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(" ")); return; }
            const s = document.createElement("span");
            s.className = "w";
            s.textContent = tok;
            frag.appendChild(s);
            words.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n, inKw || n.classList.contains("kw"));
      });
    }
    walk(manText, false);
    words.forEach((w) => w.style.setProperty("--o", reduce.matches ? 1 : 0.18));
  })();
  const wordVals = words.map(() => -1);

  /* ---------- revelado a prueba de fallos ---------- */
  $$(".h2[data-reveal]").forEach((h) => {
    const outer = document.createElement("span");
    outer.className = "mask";
    const inner = document.createElement("span");
    inner.className = "mask__in";
    while (h.firstChild) inner.appendChild(h.firstChild);
    outer.appendChild(inner);
    h.appendChild(outer);
  });
  $$("[data-reveal]").forEach((el, i) => { if (!el.style.getPropertyValue("--d") && el.dataset.delay) el.style.setProperty("--d", el.dataset.delay + "ms"); });
  const pending = new Set($$("[data-reveal]"));
  function reveal(el) {
    if (!pending.has(el)) return;
    pending.delete(el);
    el.classList.add("is-in");
    if (el.classList.contains("kpi")) runCounters();
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    pending.forEach((el) => io.observe(el));
  }
  function geometryReveal() {
    const h = vh();
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < h * 0.92 && r.bottom > 0) reveal(el);
    });
  }

  /* ---------- contadores KPI ---------- */
  let countersRan = false;
  function runCounters() {
    if (countersRan) return;
    countersRan = true;
    $$("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || "0", 10);
      const final = end.toFixed(dec);
      if (reduce.matches) { el.textContent = final; return; }
      const t0 = performance.now();
      (function step(now) {
        const t = clamp((now - t0) / 1500);
        el.textContent = (end * easeOut(t)).toFixed(dec);
        if (t < 1) requestAnimationFrame(step); else el.textContent = final;
      })(t0);
    });
  }

  /* ---------- termómetro y progreso de scroll ---------- */
  const mix = (a, b, t) => {
    const p = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const A = p(a), B = p(b);
    return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
  };

  /* ---------- servicios: layout ---------- */
  let svcMax = 0;
  function layoutServices() {
    if (!svcSec || !svcPin || !svcTrack || !svcViewport) return;
    const want = desk.matches && !reduce.matches;
    svcSec.classList.toggle("svc-pinned", want);
    if (want) {
      svcMax = Math.max(0, svcTrack.scrollWidth - svcViewport.clientWidth);
      svcPin.style.height = vh() + svcMax + "px";
    } else {
      svcMax = 0;
      svcPin.style.height = "";
      svcTrack.style.transform = "";
    }
  }

  /* ---------- campo: puntos calientes ---------- */
  const hotspots = $$(".hs");
  function placeHotspots() {
    if (!campoFrame) return;
    const cw = campoFrame.clientWidth, ch = campoFrame.clientHeight;
    if (!cw || !ch) return;
    const s = Math.max(cw / 1600, ch / 900);
    hotspots.forEach((b) => {
      const fx = parseFloat(b.dataset.fx), fy = parseFloat(b.dataset.fy);
      const x = (cw - 1600 * s) * 0.72 + fx * 1600 * s;
      const y = (ch - 900 * s) * 0.5 + fy * 900 * s;
      b.hidden = x < 14 || x > cw - 14 || y < 14 || y > ch - 14;
      b.style.left = x + "px";
      b.style.top = y + "px";
    });
  }
  hotspots.forEach((b) => b.addEventListener("click", () => {
    const was = b.classList.contains("is-tap");
    hotspots.forEach((o) => o.classList.remove("is-tap"));
    if (!was) b.classList.add("is-tap");
  }));
  const thermalBtn = $("#thermalBtn");
  if (thermalBtn && campoFrame) thermalBtn.addEventListener("click", () => {
    const on = campoFrame.classList.toggle("is-thermal");
    thermalBtn.setAttribute("aria-pressed", String(on));
    thermalBtn.textContent = on ? "Volver a vista normal" : "Ver en modo térmico";
  });

  /* ---------- proceso: marcas del termómetro ---------- */
  const yFor = (t) => 440 - ((t - 16) / 24) * 400;
  (function buildThermoMarks() {
    const g = $("#thermoMarks");
    if (!g) return;
    let out = "";
    for (let t = 16; t <= 40; t += 2) {
      const y = yFor(t);
      const major = t % 4 === 0;
      out += `<line x1="86" x2="${major ? 100 : 94}" y1="${y}" y2="${y}" stroke="rgba(167,174,214,.6)" stroke-width="${major ? 2 : 1}"/>`;
      if (major) out += `<text x="106" y="${y + 4}">${t}°</text>`;
    }
    g.innerHTML = out;
  })();

  /* ---------- motor de scroll (un solo rAF) ---------- */
  let ticking = false, lastY = 0, lastHeaderY = 0;
  const cache = {};
  function setVar(el, name, val) {
    const k = (el.id || el.className) + name;
    if (cache[k] === val) return;
    cache[k] = val;
    el.style.setProperty(name, val);
  }
  function update() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset;
    const H = vh();
    const docMax = Math.max(1, root.scrollHeight - H);
    const pageP = clamp(y / docMax);
    root.style.setProperty("--page-p", pageP.toFixed(4));
    const temp = 38 - 14 * pageP;
    root.style.setProperty("--lvl", ((temp - 16) / 24).toFixed(4));
    if (railRead) railRead.textContent = Math.round(temp) + "°";
    if (mRead) mRead.textContent = Math.round(temp) + "°C";

    /* encabezado: se oculta al bajar */
    if (header && !(menu && menu.classList.contains("is-open"))) {
      if (y > 220 && y > lastHeaderY + 6) header.classList.add("is-hidden");
      else if (y < lastHeaderY - 4 || y < 120) header.classList.remove("is-hidden");
    }
    lastHeaderY = y;

    /* hero */
    if (hero && heroStage) {
      const r = hero.getBoundingClientRect();
      const total = desk.matches ? hero.offsetHeight - H : hero.offsetHeight * 0.8;
      const p = reduce.matches ? 0 : clamp(-r.top / Math.max(1, total));
      heroP = p;
      heroStage.style.setProperty("--ds", (1 + (desk.matches ? 0.55 : 0.22) * p).toFixed(4));
      heroStage.style.setProperty("--dr", (40 * p).toFixed(2) + "deg");
      heroStage.style.setProperty("--ty", (-8 * p).toFixed(3) + "vh");
    }

    /* manifiesto */
    if (manifesto && manStage) {
      const r = manifesto.getBoundingClientRect();
      const track = Math.max(1, manifesto.offsetHeight - H);
      const p = clamp(-r.top / track);
      manStage.style.setProperty("--p", p.toFixed(3));
      const textP = clamp(p / 0.62);
      const n = words.length;
      if (!reduce.matches) {
        for (let i = 0; i < n; i++) {
          const wp = clamp((textP - (i / n) * 0.86) / 0.14);
          const o = (0.18 + 0.82 * wp).toFixed(2);
          if (wordVals[i] !== o) { wordVals[i] = o; words[i].style.setProperty("--o", o); }
        }
      }
      if (pillars) pillars.classList.toggle("on", p > 0.7 || reduce.matches || r.bottom < H * 0.6);
    }

    /* servicios */
    if (svcSec && svcTrack) {
      if (svcSec.classList.contains("svc-pinned") && svcMax > 0) {
        const r = svcPin.getBoundingClientRect();
        const p = clamp(-r.top / svcMax);
        svcTrack.style.transform = `translate3d(${(-p * svcMax).toFixed(1)}px,0,0)`;
        const idx = Math.round(p * (svcDots.length - 1));
        svcDots.forEach((d, i) => d.classList.toggle("is-on", i === idx));
      } else if (!desk.matches) {
        svcCards.forEach((c, i) => {
          const inner = c.firstElementChild;
          const next = svcCards[i + 1];
          if (!inner) return;
          if (!next) { setVar(inner, "--sc", 1); setVar(inner, "--br", 1); return; }
          const stickyTop = 76 + i * 14;
          const d = next.getBoundingClientRect().top - stickyTop;
          const prog = clamp(1 - d / Math.max(200, c.offsetHeight));
          setVar(inner, "--sc", (1 - 0.04 * prog).toFixed(3));
          setVar(inner, "--br", (1 - 0.25 * prog).toFixed(3));
        });
      }
    }

    /* en campo */
    if (campo && campoStage) {
      const r = campo.getBoundingClientRect();
      const track = Math.max(1, campo.offsetHeight - H);
      const p = reduce.matches ? 1 : clamp(-r.top / track);
      const e = reduce.matches ? 1 : easeOut(clamp(p / 0.55));
      campoStage.style.setProperty("--e", e.toFixed(4));
      campo.classList.toggle("campo--on", p > 0.55 || reduce.matches);
      if (r.top < H && r.bottom > 0) placeHotspots();
    }

    /* proceso */
    if (procGrid && procSteps) {
      const g = procGrid.getBoundingClientRect();
      const s = procSteps.getBoundingClientRect();
      const sp = clamp((H * 0.55 - g.top) / Math.max(1, g.height - H * 0.2));
      const lp = clamp((H * 0.62 - s.top) / Math.max(1, s.height));
      if (procLine) procLine.style.strokeDashoffset = (1 - lp).toFixed(4);
      const t = 38 - 14 * sp;
      if (mercury) {
        mercury.setAttribute("y", yFor(t).toFixed(1));
        mercury.style.fill = mix("#19A9E5", "#E8333B", clamp((t - 24) / 14));
      }
      const pr = $("#procRead"); if (pr) pr.textContent = t.toFixed(0) + "°C";
      const pb = $("#procBarRead"); if (pb) pb.textContent = t.toFixed(0) + "°";
      const bar = $("#procBar"); if (bar) bar.style.setProperty("--pf", sp.toFixed(3));
      let best = null, bd = 1e9;
      steps.forEach((st) => {
        const b = st.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - H * 0.5);
        if (d < bd) { bd = d; best = st; }
      });
      steps.forEach((st) => st.classList.toggle("is-on", st === best && bd < H * 0.6));
    }

    /* cierre: el líquido sube */
    if (closing && liquidLvl) {
      const r = closing.getBoundingClientRect();
      const f = clamp((H - r.top) / (H * 1.05));
      liquidLvl.style.setProperty("--lvl", (400 - 360 * easeOut(f)).toFixed(1));
    }
  }
  let heroP = 0;
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); geometryReveal(); }); } }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", () => { layoutServices(); placeHotspots(); request(); });
  window.addEventListener("load", () => { layoutServices(); request(); setTimeout(() => { layoutServices(); geometryReveal(); request(); }, 2000); });
  layoutServices();
  update();
  geometryReveal();
  setTimeout(geometryReveal, 2000);
  if (desk.addEventListener) desk.addEventListener("change", () => { layoutServices(); request(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutServices(); request(); });

  /* ==========================================================================
     HERO: dial, ciclo de temperatura y partículas
     ========================================================================== */
  const ticksG = $("#ticks");
  if (ticksG) {
    let t = "";
    for (let i = 0; i < 72; i++) {
      const a = (i * 5 * Math.PI) / 180;
      const major = i % 5 === 0;
      const r1 = major ? 166 : 170, r2 = major ? 184 : 178;
      t += `<line class="tick${major ? " tick--major" : ""}" style="--i:${i}" x1="${(200 + r1 * Math.cos(a)).toFixed(2)}" y1="${(200 + r1 * Math.sin(a)).toFixed(2)}" x2="${(200 + r2 * Math.cos(a)).toFixed(2)}" y2="${(200 + r2 * Math.sin(a)).toFixed(2)}"/>`;
    }
    ticksG.innerHTML = t;
  }
  const dialArc = $("#dialArc"), dialKnob = $("#dialKnob");
  const tempNum = $("#tempNum"), tempLabel = $("#tempLabel");
  let heat = 1, heroVisible = true, lastTxt = "";
  function cycleHeat(ms) {
    const s = (ms % 12000) / 1000;
    if (s < 2) return 1;
    if (s < 5) return 1 - ease((s - 2) / 3);
    if (s < 9) return 0;
    return ease((s - 9) / 3);
  }
  function paintDial(h) {
    const temp = 24 + h * 14;
    const frac = clamp((temp - 16) / 24);
    if (dialArc) dialArc.setAttribute("stroke-dasharray", `${(frac * 706.86).toFixed(1)} 942.48`);
    if (dialKnob) {
      const ang = ((135 + frac * 270) * Math.PI) / 180;
      dialKnob.setAttribute("cx", (200 + 150 * Math.cos(ang)).toFixed(1));
      dialKnob.setAttribute("cy", (200 + 150 * Math.sin(ang)).toFixed(1));
      dialKnob.setAttribute("stroke", h > 0.5 ? "#F6B91C" : "#19A9E5");
    }
    const txt = temp.toFixed(1);
    if (txt !== lastTxt && tempNum) { lastTxt = txt; tempNum.textContent = txt; }
    if (tempLabel) {
      const lab = h > 0.5 ? "AFUERA" : "CON TU MINISPLIT";
      if (tempLabel.textContent !== lab) { tempLabel.textContent = lab; tempLabel.style.color = h > 0.5 ? "#F6B91C" : "#19A9E5"; }
    }
  }
  if (heroStage) {
    paintDial(1);
    if (!reduce.matches) heroStage.classList.add("is-live");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; }, { threshold: 0 }).observe(heroStage);
    }
  }

  /* partículas */
  const canvas = $("#thermal-canvas");
  const ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  let CW = 0, CH = 0, dpr = 1, parts = [];
  const mouse = { x: -999, y: -999 };
  function sizeCanvas() {
    if (!canvas || !heroStage) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    CW = heroStage.clientWidth; CH = heroStage.clientHeight;
    canvas.width = CW * dpr; canvas.height = CH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const N = desk.matches ? 90 : 42;
    parts = [];
    for (let i = 0; i < N; i++) {
      const snow = i % 2 === 0;
      parts.push({
        snow, x: Math.random() * CW, y: Math.random() * CH,
        r: snow ? 1 + Math.random() * 2 : 1 + Math.random() * 1.4,
        v: snow ? 0.25 + Math.random() * 0.6 : 0.3 + Math.random() * 0.7,
        ph: Math.random() * 6.28, sw: 0.4 + Math.random() * 0.8,
        hue: Math.random() < 0.5 ? "#F6B91C" : "#E8333B",
        vx: 0, vy: 0
      });
    }
  }
  function drawFlake(x, y, r) {
    const L = r * 3.4;
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      ctx.moveTo(x - Math.cos(a) * L, y - Math.sin(a) * L);
      ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
    }
    ctx.stroke();
  }
  function drawParts(t, animate) {
    if (!ctx) return;
    ctx.clearRect(0, 0, CW, CH);
    ctx.globalCompositeOperation = "lighter";
    for (const p of parts) {
      if (animate) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { const d = Math.sqrt(d2) || 1, f = (120 - d) / 120; p.vx += (dx / d) * f * 1.6; p.vy += (dy / d) * f * 1.6; }
        p.vx *= 0.9; p.vy *= 0.9;
        if (p.snow) { p.y += p.v + p.vy; p.x += Math.sin(t * 0.001 * p.sw + p.ph) * 0.35 + p.vx; if (p.y > CH + 10) { p.y = -10; p.x = Math.random() * CW; } }
        else { p.y -= p.v - p.vy; p.x += Math.sin(t * 0.0015 * p.sw + p.ph) * 0.25 + p.vx; if (p.y < -10) { p.y = CH + 10; p.x = Math.random() * CW; } }
        if (p.x < -10) p.x = CW + 10; else if (p.x > CW + 10) p.x = -10;
      }
      if (p.snow) {
        const a = 0.12 + 0.85 * (1 - heat);
        ctx.strokeStyle = `rgba(190,235,255,${a})`;
        ctx.fillStyle = `rgba(190,235,255,${a})`;
        ctx.lineWidth = 1;
        if (p.r > 1.8) drawFlake(p.x, p.y, p.r);
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
      } else {
        const flick = 0.6 + 0.4 * Math.sin(t * 0.006 * p.sw + p.ph);
        ctx.globalAlpha = (0.1 + 0.85 * heat) * flick;
        ctx.fillStyle = p.hue;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }
  let ax = 0, ay = 0, tx = 0, ty = 0;
  if (canvas && ctx) {
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
    if (heroStage && fine.matches) {
      heroStage.addEventListener("pointermove", (e) => {
        const r = heroStage.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        tx = (e.clientX / vw() - 0.5) * 2; ty = (e.clientY / vh() - 0.5) * 2;
      });
      heroStage.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; tx = ty = 0; });
    }
  }
  if (reduce.matches) {
    heat = 1; paintDial(1);
    if (ctx) drawParts(0, false);
  } else {
    const t0 = performance.now();
    (function loop(now) {
      requestAnimationFrame(loop);
      if (document.hidden || !heroVisible || !heroStage) return;
      const raw = cycleHeat(now - t0);
      heat = raw;
      const eff = clamp(raw * (1 - 0.85 * heroP));
      heroStage.style.setProperty("--heat", eff.toFixed(3));
      paintDial(raw);
      ax = lerp(ax, tx, 0.06); ay = lerp(ay, ty, 0.06);
      heroStage.style.setProperty("--ax", (ax * 20).toFixed(1) + "px");
      heroStage.style.setProperty("--ay", (ay * 20).toFixed(1) + "px");
      heroStage.style.setProperty("--px", (ax * -12).toFixed(1) + "px");
      heroStage.style.setProperty("--py", (ay * -12).toFixed(1) + "px");
      drawParts(now, true);
    })(t0);
  }

  /* ==========================================================================
     Sectores (acordeón con rotación automática)
     ========================================================================== */
  const sectors = $$(".sector");
  let secIdx = 0, secUser = false;
  function setSector(i) {
    sectors.forEach((s, k) => s.classList.toggle("is-active", k === i));
    secIdx = i;
  }
  sectors.forEach((s, i) => {
    $(".sector__tab", s).addEventListener("click", () => { secUser = true; setSector(i); });
    s.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && desk.matches) { secUser = true; setSector(i); } });
    s.addEventListener("focusin", () => { secUser = true; setSector(i); });
  });
  if (sectors.length && !reduce.matches) {
    setInterval(() => {
      if (secUser || document.hidden) return;
      const r = $("#acc").getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh()) return;
      setSector((secIdx + 1) % sectors.length);
    }, 5000);
  }

  /* ==========================================================================
     Autodiagnóstico
     ========================================================================== */
  const dChips = $$(".dchip");
  const dRes = $("#diagResult"), dStat = $("#diagStatus"), dCta = $("#diagCta");
  const dNames = { enfria: "no enfría como antes", gotea: "gotea agua", ruido: "hace ruidos raros", huele: "huele raro", apaga: "se apaga solo", nunca: "nunca le he dado mantenimiento" };
  function evalDiag() {
    const sel = dChips.filter((c) => c.getAttribute("aria-pressed") === "true").map((c) => c.dataset.k);
    ["gotea", "ruido", "enfria"].forEach((k) => dRes.classList.toggle("has-" + k, sel.includes(k)));
    if (!sel.length) {
      dStat.textContent = "Esperando tus señales…";
      dCta.dataset.waMsg = "Hola, quiero que revisen mi equipo de aire acondicionado.";
    } else {
      const only = sel.length === 1 && sel[0] === "nunca";
      const withNunca = sel.includes("nunca") && sel.length > 1;
      const svc = only ? "Mantenimiento preventivo" : withNunca ? "Mantenimiento correctivo y preventivo" : "Mantenimiento correctivo";
      dStat.innerHTML = `Con lo que notas, lo que conviene es: <b>${svc}</b>. Te lo revisamos y te decimos exactamente qué hace falta.`;
      dCta.dataset.waMsg = `Hola, quiero que revisen mi equipo de aire acondicionado. Lo que noto: ${sel.map((k) => dNames[k]).join(", ")}. Servicio que parece convenir: ${svc}.`;
    }
    if (waOn) dCta.setAttribute("href", waUrl(dCta.dataset.waMsg));
  }
  dChips.forEach((c) => c.addEventListener("click", (e) => {
    const on = c.getAttribute("aria-pressed") === "true";
    c.setAttribute("aria-pressed", String(!on));
    const r = c.getBoundingClientRect();
    const rp = document.createElement("span");
    rp.className = "ripple";
    rp.style.left = (e.clientX - r.left || r.width / 2) + "px";
    rp.style.top = (e.clientY - r.top || r.height / 2) + "px";
    c.appendChild(rp);
    setTimeout(() => rp.remove(), 800);
    evalDiag();
  }));

  /* ==========================================================================
     Opiniones: hileras en movimiento
     ========================================================================== */
  $$("[data-mq]").forEach((mq) => {
    const track = $(".mq__track", mq);
    if (!track || reduce.matches) return;
    Array.from(track.children).forEach((c) => {
      const cl = c.cloneNode(true);
      cl.setAttribute("aria-hidden", "true");
      track.appendChild(cl);
    });
    // asegurar que una mitad cubra al menos el ancho de pantalla
    mq.classList.add("is-run");
  });

  /* ==========================================================================
     Horario en vivo (America/Mazatlan)
     ========================================================================== */
  (function openStatus() {
    const chip = $("#openChip"), txt = $("#openText");
    if (!chip || !txt) return;
    const sched = { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 15] };
    const fmtH = (h) => (h > 12 ? h - 12 : h) + ":00 " + (h >= 12 ? "pm" : "am");
    function paint() {
      let day, hr, mn;
      try {
        const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Mazatlan", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
        const g = (t) => (parts.find((p) => p.type === t) || {}).value;
        day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g("weekday")];
        hr = parseInt(g("hour"), 10) % 24; mn = parseInt(g("minute"), 10);
      } catch (e) { const d = new Date(); day = d.getDay(); hr = d.getHours(); mn = d.getMinutes(); }
      $$("#hours tr").forEach((tr) => tr.classList.toggle("is-today", tr.dataset.days.split(",").map(Number).includes(day)));
      const s = sched[day], now = hr + mn / 60;
      chip.classList.remove("is-open", "is-closed");
      if (s && now >= s[0] && now < s[1]) {
        chip.classList.add("is-open");
        txt.textContent = `Abierto ahora · cierra a las ${fmtH(s[1])}`;
      } else {
        chip.classList.add("is-closed");
        if (s && now < s[0]) txt.textContent = `Cerrado · abre hoy a las ${fmtH(s[0])}`;
        else {
          const nd = (day + 1) % 7;
          if (!sched[nd]) txt.textContent = "Cerrado · abre el lunes a las 9:00 am";
          else txt.textContent = `Cerrado · abre mañana a las ${fmtH(sched[nd][0])}`;
        }
      }
    }
    paint();
    setInterval(paint, 60000);
  })();

  /* inclinación 3D del mapa */
  const whereMap = $("#whereMap"), whereTilt = $("#whereTilt");
  if (whereMap && whereTilt && fine.matches && !reduce.matches) {
    whereMap.addEventListener("pointermove", (e) => {
      const r = whereMap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      whereTilt.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
      whereTilt.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
    });
    whereMap.addEventListener("pointerleave", () => { whereTilt.style.setProperty("--ry", "0deg"); whereTilt.style.setProperty("--rx", "0deg"); });
  }

  /* ==========================================================================
     Contacto: dial de temperatura y formulario
     ========================================================================== */
  const tDial = $("#tdial"), tRange = $("#tRange"), tArc = $("#tArc"), tKnob = $("#tKnob");
  const tVal = $("#tVal"), tLabel = $("#tLabel"), tAura = $("#contactAura");
  let tTemp = 24;
  function tName(v) { return v <= 19 ? "Modo iglú" : v <= 23 ? "Fresquecito" : v <= 26 ? "Confort total" : "Templado"; }
  function setTemp(v) {
    v = clamp(Math.round(v), 16, 30);
    tTemp = v;
    const f = (v - 16) / 14;
    if (tArc) tArc.setAttribute("stroke-dasharray", `${(f * 556).toFixed(1)} 742`);
    if (tKnob) {
      const a = ((135 + f * 270) * Math.PI) / 180;
      tKnob.setAttribute("cx", (150 + 118 * Math.cos(a)).toFixed(1));
      tKnob.setAttribute("cy", (150 + 118 * Math.sin(a)).toFixed(1));
    }
    if (tVal) tVal.textContent = v;
    if (tLabel) tLabel.textContent = tName(v);
    if (tRange) { tRange.value = v; tRange.setAttribute("aria-valuetext", `${v} grados, ${tName(v)}`); }
    if (tAura) tAura.style.background = `radial-gradient(60% 55% at 15% 25%, rgba(25,169,229,${(0.15 + 0.4 * (1 - f)).toFixed(2)}), transparent 70%), radial-gradient(60% 55% at 90% 85%, rgba(232,51,59,${(0.1 + 0.4 * f).toFixed(2)}), transparent 70%)`;
  }
  if (tRange) tRange.addEventListener("input", () => setTemp(parseFloat(tRange.value)));
  if (tDial) {
    let drag = false;
    const fromPointer = (e) => {
      const r = tDial.getBoundingClientRect();
      const deg = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
      let a = (deg - 135 + 720) % 360;
      if (a > 270) a = a > 315 ? 0 : 270;
      setTemp(16 + (a / 270) * 14);
    };
    tDial.addEventListener("pointerdown", (e) => { drag = true; tDial.setPointerCapture(e.pointerId); fromPointer(e); });
    tDial.addEventListener("pointermove", (e) => { if (drag) fromPointer(e); });
    ["pointerup", "pointercancel"].forEach((ev) => tDial.addEventListener(ev, () => { drag = false; }));
  }
  setTemp(24);

  const form = $("#form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = $("#fNombre").value.trim();
      const err = $("#errNombre");
      if (!nombre) { err.hidden = false; $("#fNombre").focus(); return; }
      err.hidden = true;
      if (!waOn) return;
      const tipo = (form.querySelector('input[name="tipo"]:checked') || {}).value || "Casa";
      const serv = $("#fServ").value;
      const extra = $("#fMsg").value.trim();
      const msg = `Hola, soy ${nombre}. Vi su página y quiero una cotización.\nEspacio: ${tipo}\nNecesito: ${serv}\nTemperatura que busco: ${tTemp} °C${extra ? "\n" + extra : ""}`;
      window.open(waUrl(msg), "_blank", "noopener");
    });
    $("#fNombre").addEventListener("input", () => { $("#errNombre").hidden = true; });
  }

  /* ==========================================================================
     Interacción: halo térmico, imán, onda, foco de tarjetas, tooltip
     ========================================================================== */
  const halo = $("#halo");
  if (halo && fine.matches && !reduce.matches) {
    let hx = -400, hy = -400, mx = -400, my = -400, lightCheck = 0;
    window.addEventListener("pointermove", (e) => {
      mx = e.clientX; my = e.clientY;
      halo.classList.add("is-on");
      const now = performance.now();
      if (now - lightCheck > 120) {
        lightCheck = now;
        const el = document.elementFromPoint(mx, my);
        halo.classList.toggle("on-light", !!(el && el.closest(".section--ice, .section--ice2")));
      }
    }, { passive: true });
    document.addEventListener("pointerleave", () => halo.classList.remove("is-on"));
    (function follow() {
      hx = lerp(hx, mx, 0.12); hy = lerp(hy, my, 0.12);
      halo.style.transform = `translate3d(${hx.toFixed(1)}px,${hy.toFixed(1)}px,0)`;
      requestAnimationFrame(follow);
    })();
  }
  if (fine.matches && !reduce.matches) {
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const dx = clamp(((e.clientX - (r.left + r.width / 2)) / r.width) * 16, -8, 8);
        const dy = clamp(((e.clientY - (r.top + r.height / 2)) / r.height) * 16, -8, 8);
        b.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });
    $$(".card-fx").forEach((c) => c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", e.clientX - r.left + "px");
      c.style.setProperty("--my", e.clientY - r.top + "px");
    }));
  }
  $$(".btn").forEach((b) => b.addEventListener("click", (e) => {
    if (reduce.matches) return;
    const r = b.getBoundingClientRect();
    const rp = document.createElement("span");
    rp.className = "ripple";
    rp.style.left = (e.clientX - r.left || r.width / 2) + "px";
    rp.style.top = (e.clientY - r.top || r.height / 2) + "px";
    b.appendChild(rp);
    setTimeout(() => rp.remove(), 800);
  }));

  const tip = $("#waTip");
  if (tip && waOn) {
    setTimeout(() => { tip.classList.add("is-show"); setTimeout(() => tip.classList.remove("is-show"), 5000); }, 6000);
  }

  /* ==========================================================================
     VIDEOS: se reproducen con un clic (con sonido) y solo suena uno a la vez
     ========================================================================== */
  (function videos() {
    const figs = $$("[data-video]");
    const vids = figs.map((f) => $("video", f));
    figs.forEach((fig, i) => {
      const v = vids[i], btn = $(".vid__play", fig);
      if (!v || !btn) return;
      btn.addEventListener("click", () => {
        v.controls = true;
        fig.classList.add("is-playing");
        const p = v.play();
        if (p && p.catch) p.catch(() => { fig.classList.remove("is-playing"); v.controls = false; });
      });
      v.addEventListener("play", () => {
        vids.forEach((o) => { if (o && o !== v && !o.paused) o.pause(); });
      });
      v.addEventListener("ended", () => {
        fig.classList.remove("is-playing");
        v.controls = false;
        v.load();                                   // vuelve a mostrar la portada
      });
    });
  })();

  /* ==========================================================================
     GALERÍA: visor de fotos (flechas, teclado, deslizar y Esc)
     ========================================================================== */
  (function gallery() {
    const dlg = $("#lb");
    const btns = $$(".gal__btn");
    if (!dlg || !btns.length || typeof dlg.showModal !== "function") return;  // sin soporte: las fotos siguen visibles
    const img = $("#lbImg"), cap = $("#lbCap"), count = $("#lbCount");
    let cur = 0, lastFocus = null, sx = null;

    function show(i) {
      cur = (i + btns.length) % btns.length;
      const b = btns[cur];
      img.src = b.dataset.full;
      img.alt = $("img", b).alt;
      cap.textContent = b.dataset.cap || "";
      count.textContent = (cur + 1) + " / " + btns.length;
      [cur + 1, cur - 1].forEach((k) => { new Image().src = btns[(k + btns.length) % btns.length].dataset.full; });  // precarga vecinas
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      dlg.showModal();
      root.classList.add("lb-open");
    }
    btns.forEach((b, i) => b.addEventListener("click", () => open(i)));
    $(".lb__x", dlg).addEventListener("click", () => dlg.close());
    $(".lb__nav--prev", dlg).addEventListener("click", () => show(cur - 1));
    $(".lb__nav--next", dlg).addEventListener("click", () => show(cur + 1));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });          // clic en el fondo
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(cur + 1);
      else if (e.key === "ArrowLeft") show(cur - 1);
    });
    dlg.addEventListener("pointerdown", (e) => { sx = e.clientX; });
    dlg.addEventListener("pointerup", (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 60) show(cur + (dx < 0 ? 1 : -1));                                // deslizar
    });
    dlg.addEventListener("close", () => {
      root.classList.remove("lb-open");
      img.removeAttribute("src");
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    });
  })();

  /* arranque final */
  request();
})();
