// PinYourSite vector showcase: an isometric township drawn in SVG at runtime.
// Plots carry availability colours, pins drop onto open plots, the tower's
// windows glow, and a selection cycles through plots like the live product.
const $ = (s, r = document) => r.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const scene = $("#pys-scene");

if (scene) {
  const S = 44, OX = 470, OY = 205;
  const iso = (x, y, z = 0) => [OX + (x - y) * S * 0.866, OY + (x + y) * S * 0.5 - z * S];
  const pts = (list) => list.map((p) => iso(...p).map((n) => n.toFixed(1)).join(",")).join(" ");
  let out = "";
  const add = (s) => (out += s);
  const poly = (list, cls, extra = "") => add(`<polygon class="${cls}" points="${pts(list)}" ${extra}/>`);
  const box = (x0, y0, x1, y1, h, cls, z0 = 0) => {
    poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z0 + h], [x0, y1, z0 + h]], cls + " f-left");
    poly([[x1, y0, z0], [x1, y1, z0], [x1, y1, z0 + h], [x1, y0, z0 + h]], cls + " f-right");
    poly([[x0, y0, z0 + h], [x1, y0, z0 + h], [x1, y1, z0 + h], [x0, y1, z0 + h]], cls + " f-top");
  };

  // Deterministic illustrative inventory.
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const cols = 8, rows = 5, gap = 0.16, cell = 1.08;
  const roadRow = 2;
  const plots = [];
  const facing = ["East facing", "North facing", "West facing", "South facing"];
  const dims = ["30 × 60 ft", "35 × 55 ft", "40 × 50 ft", "30 × 50 ft", "40 × 60 ft"];
  let n = 1;
  for (let j = 0; j < rows; j++) {
    if (j === roadRow) continue;
    for (let i = 0; i < cols; i++) {
      const r = rnd();
      const status = r < 0.56 ? "a" : r < 0.74 ? "h" : "s";
      const d = dims[Math.floor(rnd() * dims.length)];
      const [w, l] = d.match(/\d+/g).map(Number);
      plots.push({ id: n++, i, j, status, dim: d, area: w * l, face: facing[(i + j) % 4], house: status !== "a" && rnd() < 0.8 });
    }
  }

  // Ground slab and compound edge
  const gx0 = -0.7, gy0 = -0.7, gx1 = cols * cell + 0.5, gy1 = rows * cell + 0.5;
  box(gx0, gy0, gx1, gy1, 0.22, "ground", -0.22);
  // Road with centre dashes and festive lights
  const ry0 = roadRow * cell + 0.05, ry1 = roadRow * cell + cell - gap - 0.05;
  poly([[gx0, ry0, 0.005], [gx1, ry0, 0.005], [gx1, ry1, 0.005], [gx0, ry1, 0.005]], "road");
  const rm = (ry0 + ry1) / 2;
  add(`<polyline class="road-line" points="${pts([[gx0 + 0.2, rm, 0.01], [gx1 - 0.2, rm, 0.01]])}"/>`);

  // Tower (back-left) drawn first so plots overlap correctly.
  const tx0 = -3.9, ty0 = -0.4, tx1 = -2.3, ty1 = 1.2, floors = 11, fh = 0.36;
  box(tx0 - 0.25, ty0 - 0.25, tx1 + 0.25, ty1 + 0.25, 0.18, "podium");
  box(tx0, ty0, tx1, ty1, floors * fh + 0.1, "tower", 0.18);
  let wi = 0;
  for (let f = 0; f < floors; f++) {
    const z = 0.18 + f * fh + 0.08;
    for (let c = 0; c < 4; c++) {
      const a = tx0 + 0.12 + c * 0.37, b = a + 0.22;
      poly([[a, ty1, z], [b, ty1, z], [b, ty1, z + 0.2], [a, ty1, z + 0.2]], "win", `style="--d:${((wi++ * 0.37) % 4).toFixed(2)}s"`);
      const a2 = ty0 + 0.12 + c * 0.37, b2 = a2 + 0.22;
      poly([[tx1, a2, z], [tx1, b2, z], [tx1, b2, z + 0.2], [tx1, a2, z + 0.2]], "win w-r", `style="--d:${((wi++ * 0.53) % 4).toFixed(2)}s"`);
    }
  }
  // Christmas star on the tower top (shown only in season via CSS)
  const [sx, sy] = iso((tx0 + tx1) / 2, (ty0 + ty1) / 2, 0.18 + floors * fh + 0.85);
  add(`<g class="xmas-svg tower-star" transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)})"><path d="M0-16 4.7-5.2 16-4.9 7.4 2.6 10.2 13.6 0 7.4-10.2 13.6-7.4 2.6-16-4.9-4.7-5.2Z"/></g>`);

  // Plots, back to front so nearer plots overlap farther ones.
  const sorted = [...plots].sort((p, q) => p.i + p.j - (q.i + q.j));
  for (const p of sorted) {
    const x0 = p.i * cell, y0 = p.j * cell, x1 = x0 + cell - gap, y1 = y0 + cell - gap;
    add(`<g class="plot p-${p.status}" data-plot="${p.id}">`);
    box(x0, y0, x1, y1, 0.06, "slab");
    if (p.house) {
      const m = 0.22;
      box(x0 + m, y0 + m, x1 - m, y1 - m, 0.42, "house", 0.06);
      const cx = (x0 + x1) / 2;
      poly([[x0 + m - 0.03, y1 - m + 0.03, 0.48], [x1 - m + 0.03, y1 - m + 0.03, 0.48], [cx, y1 - m + 0.03, 0.74]], "roof f-left");
      poly([[cx, y0 + m - 0.03, 0.74], [cx, y1 - m + 0.03, 0.74], [x1 - m + 0.03, y1 - m + 0.03, 0.48], [x1 - m + 0.03, y0 + m - 0.03, 0.48]], "roof f-right");
    }
    add(`</g>`);
  }

  // Pine trees on the near edge and right side, snow caps appear in season.
  const tree = (x, y, k = 1) => {
    const [bx, by] = iso(x, y, 0);
    const h = 46 * k, w = 17 * k;
    add(`<g class="pine" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)})"><rect x="-2" y="-8" width="4" height="9" class="trunk"/>` +
      `<path class="needles" d="M0 ${-h}L${w} ${-h * 0.42}H${-w}Z M0 ${-h * 0.72}L${w * 1.25} ${-h * 0.12}H${-w * 1.25}Z"/>` +
      `<path class="snowcap xmas-svg" d="M0 ${-h}L${w * 0.45} ${-h * 0.74}L${w * 0.15} ${-h * 0.79}L0 ${-h * 0.72}L${-w * 0.15} ${-h * 0.79}L${-w * 0.45} ${-h * 0.74}Z"/></g>`);
  };
  for (let i = 0; i <= cols; i += 2) tree(i * cell + 0.2, gy1 + 0.35, i % 4 ? 0.85 : 1);
  for (let j = 0; j <= rows; j += 2) tree(gx1 + 0.35, j * cell + 0.3, j % 4 ? 1 : 0.85);
  tree(gx0 - 0.5, gy1 + 0.2, 1.1);

  // String lights along the road edge (season only)
  let lights = '<g class="xmas-svg road-lights">';
  for (let k = 0; k <= 26; k++) {
    const x = gx0 + 0.25 + k * ((gx1 - gx0 - 0.5) / 26);
    const [lx, ly] = iso(x, ry1 + 0.06, 0.12 + Math.sin(k * 1.4) * 0.03);
    lights += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.2" class="bulb b${k % 4}" style="--d:${((k * 0.29) % 2).toFixed(2)}s"/>`;
  }
  add(lights + "</g>");

  // Pins dropped on a handful of available plots
  const pinTargets = plots.filter((p) => p.status === "a").filter((_, k) => k % 3 === 0).slice(0, 6);
  for (const [k, p] of pinTargets.entries()) {
    const [px, py] = iso(p.i * cell + 0.46, p.j * cell + 0.46, 0.1);
    add(`<g class="pin" style="--d:${(k * 0.18).toFixed(2)}s" transform="translate(${px.toFixed(1)} ${py.toFixed(1)})"><ellipse class="pin-shadow" rx="9" ry="4"/><g class="pin-body"><path d="M0-6C-11-20-15-27-15-35A15 15 0 0 1 15-35C15-27 11-20 0-6Z"/><circle cy="-35" r="5.5"/></g></g>`);
  }

  // Selection ring
  add(`<g id="scene-select" class="select-ring"><polygon class="sel-outline"/><ellipse class="pulse" rx="40" ry="20"/></g>`);
  scene.innerHTML = out;
  // Fit the viewBox to the drawing so the township fills its card.
  const bb = scene.getBBox();
  const pad = 26;
  const vb = { x: bb.x - pad, y: bb.y - pad - 30, w: bb.width + pad * 2, h: bb.height + pad * 2 + 30 };
  scene.setAttribute("viewBox", `${vb.x.toFixed(0)} ${vb.y.toFixed(0)} ${vb.w.toFixed(0)} ${vb.h.toFixed(0)}`);
  scene.parentElement.style.aspectRatio = `${vb.w.toFixed(0)} / ${vb.h.toFixed(0)}`;

  // Cycle through plots like a buyer tapping the map.
  const tip = $(".plot-tip");
  const ring = $("#scene-select");
  const outline = ring.querySelector(".sel-outline");
  const pulse = ring.querySelector(".pulse");
  const label = { a: "Available", h: "On hold", s: "Booked" };
  const tour = [...plots.filter((p) => p.status === "a").slice(0, 5), plots.find((p) => p.status === "h"), plots.find((p) => p.status === "s")]
    .filter(Boolean).sort(() => 0.5 - rnd());
  let t = 0, timer = 0;
  const select = (p) => {
    const x0 = p.i * cell, y0 = p.j * cell, x1 = x0 + cell - gap, y1 = y0 + cell - gap;
    outline.setAttribute("points", pts([[x0, y0, 0.07], [x1, y0, 0.07], [x1, y1, 0.07], [x0, y1, 0.07]]));
    const [cx, cy] = iso((x0 + x1) / 2, (y0 + y1) / 2, 0.07);
    pulse.setAttribute("cx", cx.toFixed(1));
    pulse.setAttribute("cy", cy.toFixed(1));
    scene.querySelectorAll(".plot.is-sel").forEach((g) => g.classList.remove("is-sel"));
    scene.querySelector(`[data-plot="${p.id}"]`)?.classList.add("is-sel");
    $("#tip-id").textContent = String(p.id).padStart(2, "0");
    $("#tip-area").textContent = p.area.toLocaleString("en-IN") + " sq ft";
    $("#tip-more").textContent = p.face + " · " + p.dim;
    const st = $("#tip-status");
    st.textContent = label[p.status];
    st.dataset.s = p.status;
    tip.style.left = (((cx - vb.x) / vb.w) * 100).toFixed(2) + "%";
    tip.style.top = (((cy - vb.y) / vb.h) * 100).toFixed(2) + "%";
    tip.classList.toggle("flip", (cx - vb.x) / vb.w > 0.62);
    tip.classList.remove("in");
    void tip.offsetWidth;
    tip.classList.add("in");
  };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce.matches || document.body.classList.contains("motion-paused");
  const loop = () => {
    clearTimeout(timer);
    select(tour[t++ % tour.length]);
    if (!still() && !document.hidden && onScreen) timer = setTimeout(loop, 2600);
  };
  let onScreen = false;
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen) {
      scene.classList.add("drawn");
      loop();
    } else clearTimeout(timer);
  }, { threshold: 0.25 }).observe(scene);
  document.addEventListener("visibilitychange", () => onScreen && !document.hidden && loop());
  new MutationObserver(() => onScreen && loop()).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  // Visitors can tap any plot too.
  scene.addEventListener("click", (e) => {
    const g = e.target.closest("[data-plot]");
    if (!g) return;
    const p = plots.find((q) => q.id === +g.dataset.plot);
    clearTimeout(timer);
    select(p);
    t = Math.max(0, tour.indexOf(p) + 1);
    if (!still()) timer = setTimeout(loop, 5200);
  });
  select(tour[0]);
}

// Small vector cards
const floorArt = $(".floor-art");
if (floorArt) {
  let s = "";
  const W = 150, D = 44, cx = 120, base = 196;
  for (let f = 0; f < 9; f++) {
    const y = base - f * 17;
    const cls = f === 4 ? "fl sel" : f > 4 ? "fl up" : "fl";
    s += `<g class="${cls}" style="--i:${f - 4}"><path class="fl-top" d="M${cx} ${y - D / 2 - 6}l${W / 2} ${D / 2}-${W / 2} ${D / 2}-${W / 2}-${D / 2}Z"/><path class="fl-l" d="M${cx - W / 2} ${y - 6}l${W / 2} ${D / 2}v10l-${W / 2}-${D / 2}Z"/><path class="fl-r" d="M${cx + W / 2} ${y - 6}l-${W / 2} ${D / 2}v10l${W / 2}-${D / 2}Z"/>` +
      (f === 4 ? `<path class="plan" d="M${cx - 40} ${y - 6}l40 20 40-20-40-20Z M${cx} ${y - 26}v40 M${cx - 20} ${y - 16}l40 20"/>` : "") + `</g>`;
  }
  floorArt.innerHTML = s;
}
const balcony = $(".balcony-art");
if (balcony) {
  let s = `<rect class="sky" x="12" y="10" width="216" height="130" rx="10"/><circle class="moon" cx="182" cy="42" r="14"/>`;
  const towers = [[20, 70, 26], [50, 52, 22], [76, 86, 30], [110, 60, 18], [132, 76, 28], [164, 94, 24], [192, 66, 30]];
  for (const [x, h, w] of towers) {
    s += `<rect class="city" x="${x}" y="${140 - h}" width="${w}" height="${h}"/>`;
    for (let yy = 140 - h + 8; yy < 132; yy += 10) for (let xx = x + 4; xx < x + w - 4; xx += 8) if ((xx * yy) % 7 < 3) s += `<rect class="lit" x="${xx}" y="${yy}" width="3" height="4"/>`;
  }
  s += `<g class="xmas-svg flakes">${Array.from({ length: 14 }, (_, i) => `<circle cx="${18 + ((i * 53) % 205)}" cy="0" r="${1.2 + (i % 3) * 0.6}" style="--d:${((i * 0.41) % 3).toFixed(2)}s;--x:${(i % 2 ? 6 : -6)}px"/>`).join("")}</g>`;
  s += `<rect class="frame" x="12" y="10" width="216" height="130" rx="10"/><path class="frame" d="M120 10v130"/><path class="rail" d="M12 120h216M12 132h216${Array.from({ length: 12 }, (_, i) => `M${22 + i * 18} 120v20`).join("")}"/>`;
  balcony.innerHTML = s;
}
const enquiry = $(".enquiry-art");
if (enquiry) {
  enquiry.innerHTML = `<rect class="phone" x="70" y="6" width="100" height="150" rx="14"/><rect class="screen" x="78" y="18" width="84" height="126" rx="6"/>
  <g class="unit-card"><rect x="84" y="26" width="72" height="34" rx="5"/><text x="90" y="40">B-802 · 2 BHK</text><text class="dim" x="90" y="52">Available</text></g>
  <g class="bubble"><rect x="92" y="72" width="66" height="26" rx="8"/><text x="98" y="89">Is B-802 free?</text></g>
  <g class="bubble reply"><rect x="84" y="104" width="62" height="26" rx="8"/><text x="90" y="121">Yes — visit?</text></g>`;
}

// Floor card: floors above the selected one lift away, then settle.
const floorCard = document.querySelector(".show-floor");
if (floorCard) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let on = false, timer = 0;
  const tick = () => {
    clearTimeout(timer);
    if (reduce.matches || document.body.classList.contains("motion-paused")) { floorCard.classList.add("lifted"); return; }
    floorCard.classList.toggle("lifted");
    if (on && !document.hidden) timer = setTimeout(tick, floorCard.classList.contains("lifted") ? 3400 : 1600);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; on ? tick() : clearTimeout(timer); }, { threshold: 0.3 }).observe(floorCard);
}
