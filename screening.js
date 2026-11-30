// The Screening Room: a mixed-aspect film grid with silent live previews
// and a full-screen theatre for watching any film with sound.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const films = [
  { id: "pys-faayda", label: "PINYOURSITE · THE EXPLAINER", title: "Aur yeh faayda", meta: "00:38 · Hindi & Gujarati · PinYourSite by Kapadiya & Sons" },
  { id: "pys-shown", label: "PINYOURSITE · AD FILM", title: "Shown, not told", meta: "00:30 · Night drive edition · PinYourSite by Kapadiya & Sons" },
  { id: "pys-paper", label: "PINYOURSITE · AD FILM", title: "From paper to skyline", meta: "00:30 · Golden hour edition · PinYourSite by Kapadiya & Sons" },
  { id: "ugc-latest", label: "UGC AI AD FILM · LATEST", title: "The latest cut", meta: "00:41 · UGC AI ad film" },
  { id: "ugc-captioned", label: "UGC AI AD FILM · CREATOR STORIES", title: "Words that move", meta: "00:34 · Captioned film" },
  { id: "ugc-story", label: "UGC AI AD FILM · LONGER STORIES", title: "A little more story", meta: "01:52 · Extended showcase" },
];

const grid = $("#reel-grid");
if (grid) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = navigator.connection?.saveData;
  const motionOff = () => reduce.matches || saveData || document.body.classList.contains("motion-paused");
  const theatre = $("#theatre");
  const player = $("#theatre-video");
  let current = 0;

  // Silent previews: load only when a tile is on screen, pause the rest.
  const visible = new Set();
  const playLoop = (video) => {
    if (motionOff() || theatre.open || document.hidden) return;
    if (!video.src) video.src = video.dataset.src;
    video.play().then(() => video.closest(".reel-media").classList.add("is-live")).catch(() => {});
  };
  const stopLoop = (video) => video.pause();
  const syncLoops = () => $$(".reel-loop", grid).forEach((v) => (visible.has(v) ? playLoop(v) : stopLoop(v)));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const v = $(".reel-loop", e.target);
        if (!v) return;
        e.isIntersecting ? visible.add(v) : visible.delete(v);
      });
      syncLoops();
    },
    { threshold: 0.35 },
  );
  $$(".reel-tile", grid).forEach((t) => io.observe(t));
  document.addEventListener("visibilitychange", syncLoops);
  reduce.addEventListener?.("change", syncLoops);
  new MutationObserver(syncLoops).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  // Filters re-flow the bento grid; the View Transitions API animates it where available.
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

  // Theatre
  const order = () => films.filter((f) => !$(`[data-film="${f.id}"]`, grid)?.hidden);
  function show(id) {
    const list = order();
    current = Math.max(0, list.findIndex((f) => f.id === id));
    const film = list[current];
    player.pause();
    player.poster = `/media/${film.id}.webp`;
    player.src = `/media/${film.id}.mp4`;
    player.dataset.shape = film.id.startsWith("ugc") ? "tall" : film.id === "pys-faayda" ? "ultra" : "wide";
    $("#theatre-title").textContent = film.title;
    $("#theatre-label").textContent = "NOW SCREENING · " + film.label;
    $("#theatre-meta").textContent = film.meta;
    $("#theatre-count").textContent = String(current + 1).padStart(2, "0") + " / " + String(list.length).padStart(2, "0");
    $("#theatre-prev").disabled = list.length < 2;
    $("#theatre-next").disabled = list.length < 2;
    player.play().catch(() => {});
  }
  function step(n) {
    const list = order();
    show(list[(current + n + list.length) % list.length].id);
  }
  grid.addEventListener("click", (e) => {
    const tile = e.target.closest(".reel-open");
    if (!tile) return;
    const id = tile.closest("[data-film]").dataset.film;
    if (!theatre.open) {
      theatre.showModal();
      document.body.classList.add("modal-open", "theatre-open");
    }
    $$(".reel-loop", grid).forEach(stopLoop);
    show(id);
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
    const back = $(`[data-film="${order()[current]?.id}"] .reel-open`, grid);
    back?.focus({ preventScroll: true });
    syncLoops();
  });
  player.addEventListener("error", () => {
    if (player.getAttribute("src")) $("#theatre-meta").textContent = "This film could not load. Please try another or refresh.";
  });

  // The hero's "watch the latest film" peek opens the newest PinYourSite film directly.
  $(".latest-peek")?.addEventListener("click", (e) => {
    e.preventDefault();
    $("#studio").scrollIntoView({ behavior: motionOff() ? "auto" : "smooth" });
    setTimeout(() => $('[data-film="pys-faayda"] .reel-open', grid)?.click(), motionOff() ? 0 : 900);
  });
}
