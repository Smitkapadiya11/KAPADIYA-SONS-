// The Screening Room + theatre. Tiles play silent previews only while on screen;
// any element with data-open-film="<id>" opens the theatre with sound.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const films = [
  { id: "prem-wild", label: "PREMIERE · DOCUMENTARY", title: "The Plot Hunters", meta: "00:40 · PinYourSite by Kapadiya Tech Labs" },
  { id: "prem-drama", label: "PREMIERE · DRAMA", title: "The Unveiling", meta: "00:40 · PinYourSite by Kapadiya Tech Labs" },
  { id: "prem-heist", label: "PREMIERE · HEIST", title: "Operation Tower B", meta: "00:43 · PinYourSite by Kapadiya Tech Labs" },
  { id: "pys-faayda", label: "PINYOURSITE · THE EXPLAINER", title: "Aur yeh faayda", meta: "00:38 · Hindi & Gujarati · PinYourSite by Kapadiya Tech Labs" },
  { id: "pys-shown", label: "PINYOURSITE · AD FILM", title: "Shown, not told", meta: "00:30 · Night drive edition · PinYourSite by Kapadiya Tech Labs" },
  { id: "pys-paper", label: "PINYOURSITE · AD FILM", title: "From paper to skyline", meta: "00:30 · Golden hour edition · PinYourSite by Kapadiya Tech Labs" },
  { id: "ugc-latest", label: "UGC AI AD FILM · LATEST", title: "The latest cut", meta: "00:41 · UGC AI ad film" },
  { id: "ugc-captioned", label: "UGC AI AD FILM · CREATOR STORIES", title: "Words that move", meta: "00:34 · Captioned film" },
  { id: "ugc-story", label: "UGC AI AD FILM · LONGER STORIES", title: "A little more story", meta: "01:52 · Extended showcase" },
  { id: "spot-chase", label: "SPOTLIGHT · AI ACTION FILM", title: "No set. No car. No crew.", meta: "00:13 · 9:16 · Made with AI" },
];

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const saveData = navigator.connection?.saveData;
export const motionOff = () => reduce.matches || saveData || document.body.classList.contains("motion-paused");

const grid = $("#reel-grid");
const theatre = $("#theatre");
const player = $("#theatre-video");
let current = 0;
let outside = false;

// Silent previews
const visible = new Set();
const playLoop = (video) => {
  if (motionOff() || theatre?.open || document.hidden) return;
  if (!video.src) video.src = video.dataset.src;
  video.play().then(() => video.closest(".reel-media")?.classList.add("is-live")).catch(() => {});
};
const syncLoops = () => grid && $$(".reel-loop", grid).forEach((v) => (visible.has(v) ? playLoop(v) : v.pause()));

if (grid) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const v = $(".reel-loop", e.target);
        if (v) e.isIntersecting ? visible.add(v) : visible.delete(v);
      });
      syncLoops();
    },
    { threshold: 0.35 },
  );
  $$(".reel-tile", grid).forEach((t) => io.observe(t));
  document.addEventListener("visibilitychange", syncLoops);
  reduce.addEventListener?.("change", syncLoops);
  new MutationObserver(syncLoops).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  $$("[data-reel-filter]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const f = btn.dataset.reelFilter;
      const apply = () => {
        grid.dataset.filter = f;
        $$("[data-reel-filter]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        $$(".reel-tile", grid).forEach((t) => (t.hidden = f !== "all" && t.dataset.group !== f));
      };
      if (document.startViewTransition && !motionOff()) document.startViewTransition(apply);
      else apply();
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    }),
  );
  grid.addEventListener("click", (e) => {
    const tile = e.target.closest(".reel-open");
    if (tile) openFilm(tile.closest("[data-film]").dataset.film, false);
  });
}

// Theatre
const order = () => (outside || !grid ? films : films.filter((f) => { const t = $(`[data-film="${f.id}"]`, grid); return t && !t.hidden; }));
function show(id) {
  const list = order();
  current = Math.max(0, list.findIndex((f) => f.id === id));
  const film = list[current];
  player.pause();
  player.poster = `/media/${film.id}.webp`;
  player.src = `/media/${film.id}.mp4`;
  $("#theatre-title").textContent = film.title;
  $("#theatre-label").textContent = "NOW SCREENING · " + film.label;
  $("#theatre-meta").textContent = film.meta;
  $("#theatre-count").textContent = String(current + 1).padStart(2, "0") + " / " + String(list.length).padStart(2, "0");
  $("#theatre-prev").disabled = $("#theatre-next").disabled = list.length < 2;
  player.play().catch(() => {});
}
function step(n) {
  const list = order();
  show(list[(current + n + list.length) % list.length].id);
}
export function openFilm(id, fromOutside = true) {
  if (!theatre) return;
  outside = fromOutside;
  if (!theatre.open) {
    theatre.showModal();
    document.body.classList.add("modal-open", "theatre-open");
  }
  $$("video[data-src]").forEach((v) => v.pause());
  show(id);
}
if (theatre) {
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open-film]");
    if (b) openFilm(b.dataset.openFilm, true);
  });
  $("#theatre-prev").addEventListener("click", () => step(-1));
  $("#theatre-next").addEventListener("click", () => step(1));
  $(".theatre-close").addEventListener("click", () => theatre.close());
  theatre.addEventListener("keydown", (e) => {
    if (e.target === player && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  theatre.addEventListener("click", (e) => {
    if (e.target === theatre) theatre.close();
  });
  theatre.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
    document.body.classList.remove("modal-open", "theatre-open");
    if (!outside && grid) $(`[data-film="${order()[current]?.id}"] .reel-open`, grid)?.focus({ preventScroll: true });
    document.dispatchEvent(new Event("theatre-closed"));
    syncLoops();
  });
  player.addEventListener("error", () => {
    if (player.getAttribute("src")) $("#theatre-meta").textContent = "This film could not load. Please try another or refresh.";
  });
}
