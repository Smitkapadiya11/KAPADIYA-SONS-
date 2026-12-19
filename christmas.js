// Christmas edition. Active 20 November – 6 January, then the site returns to
// its usual look on its own. Preview either state with ?season=christmas or ?season=off.
const root = document.documentElement;
const q = new URLSearchParams(location.search).get("season");
const now = new Date();
const m = now.getMonth(), d = now.getDate();
const inSeason = (m === 10 && d >= 20) || m === 11 || (m === 0 && d <= 6);
if (q === "off" || (!inSeason && q !== "christmas")) delete root.dataset.season;
else root.dataset.season = "christmas";

if (root.dataset.season === "christmas") {
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce.matches || document.body.classList.contains("motion-paused");

  // Fairy-light garland that hangs under the header.
  const header = $(".header");
  if (header) {
    const g = document.createElement("div");
    g.className = "xmas-garland";
    g.setAttribute("aria-hidden", "true");
    const bulbs = 34;
    let path = "M0 4";
    let dots = "";
    for (let i = 0; i < 6; i++) path += ` Q${i * 200 + 100} 34 ${(i + 1) * 200} 4`;
    for (let i = 0; i < bulbs; i++) {
      const x = (i + 0.5) * (1200 / bulbs);
      const seg = x % 200 / 200;
      const y = 4 + 30 * 4 * seg * (1 - seg) * 0.5 + 6;
      dots += `<g class="gb g${i % 4}" style="--d:${((i * 0.37) % 2.4).toFixed(2)}s" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-2" y="-6" width="4" height="4" rx="1"/><ellipse rx="3.6" ry="5.4" cy="2"/></g>`;
    }
    g.innerHTML = `<svg viewBox="0 0 1200 40" preserveAspectRatio="none"><path class="wire" d="${path}"/></svg><svg viewBox="0 0 1200 40" preserveAspectRatio="none" class="gb-layer">${dots}</svg>`;
    header.append(g);
  }

  // Hanging vector baubles in the hero.
  const baubles = $(".xmas-baubles");
  if (baubles) {
    const set = [
      { x: 58, len: 110, r: 34, c: "red", d: 0 },
      { x: 70, len: 60, r: 24, c: "gold", d: 0.6 },
      { x: 84, len: 150, r: 40, c: "green", d: 1.1 },
      { x: 93, len: 84, r: 22, c: "snow", d: 0.3 },
    ];
    baubles.innerHTML = set
      .map(
        (b) => `<span class="bauble b-${b.c}" style="left:${b.x}%;--len:${b.len}px;--r:${b.r}px;--d:${b.d}s"><svg viewBox="0 0 100 120"><line x1="50" y1="0" x2="50" y2="18"/><rect class="cap" x="40" y="14" width="20" height="12" rx="3"/><circle class="ball" cx="50" cy="70" r="44"/><path class="band" d="M10 62Q50 80 90 62M8 78Q50 96 92 78"/><path class="shine" d="M28 44Q34 34 46 30"/></svg></span>`,
      )
      .join("");
    // Touch a bauble and it rings: a harder swing that settles back.
    baubles.addEventListener("pointerdown", (e) => {
      const b = e.target.closest(".bauble");
      if (!b) return;
      b.classList.remove("jingle");
      void b.offsetWidth;
      b.classList.add("jingle");
    });
    baubles.addEventListener("pointerover", (e) => {
      const b = e.target.closest(".bauble");
      if (b && !b.classList.contains("jingle")) { b.classList.add("jingle"); setTimeout(() => b.classList.remove("jingle"), 1600); }
    });
  }

  // Seasonal ticker.
  const ticker = $(".ticker > div");
  if (ticker) {
    const items = ["MERRY CHRISTMAS", "CREATIVE THAT CONNECTS", "HAPPY NEW YEAR 2027", "TECHNOLOGY THAT WORKS", "NEW: PINYOURSITE FILMS", "MADE BY KAPADIYA TECH LABS"];
    ticker.innerHTML = [...items, ...items].map((t) => `${t} <span>❅</span> `).join("");
  }

  // Gentle snowfall across the page; stops when hidden, paused or reduced.
  const canvas = document.createElement("canvas");
  canvas.className = "xmas-snow";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, flakes = [], raf = 0, last = 0, px = -999, py = -999, vx = 0;
  addEventListener("pointermove", (e) => { vx = e.clientX - px; px = e.clientX; py = e.clientY; }, { passive: true });
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth;
    H = innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = W < 700 ? 38 : 80;
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.6 + Math.random() * 2.2,
      s: 12 + Math.random() * 34,
      w: Math.random() * Math.PI * 2,
      o: 0.25 + Math.random() * 0.55,
    }));
  };
  const draw = (t) => {
    raf = 0;
    const dt = Math.min(50, t - (last || t)) / 1000;
    last = t;
    ctx.clearRect(0, 0, W, H);
    vx *= 0.9;
    for (const f of flakes) {
      f.y += f.s * dt;
      f.w += dt * 0.8;
      f.x += Math.sin(f.w) * 0.35;
      // Flakes near the cursor are blown along with it.
      const dx = f.x - px, dy = f.y - py, d2 = dx * dx + dy * dy;
      if (d2 < 14400) { const k = 1 - d2 / 14400; f.x += (dx / 120) * k * 6 + vx * 0.04 * k; f.y += (dy / 120) * k * 3; }
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      ctx.globalAlpha = f.o;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "#fffaf0";
      ctx.fill();
    }
    if (!still() && !document.hidden) raf = requestAnimationFrame(draw);
  };
  const sync = () => {
    canvas.hidden = still();
    if (!still() && !document.hidden && !raf) { last = 0; raf = requestAnimationFrame(draw); }
  };
  size();
  addEventListener("resize", size, { passive: true });
  document.addEventListener("visibilitychange", sync);
  reduce.addEventListener?.("change", sync);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  sync();
}
