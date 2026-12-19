// Kapadiya Tech Labs — next-gen homepage behaviour.
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./site.css";
import "./screening.css";
import "./showcase.css";
import "./christmas.css";
import "./christmas.js";
import { openFilm, motionOff } from "./screening.js";
import "./showcase.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const wa = (m) => "https://wa.me/917575807403?text=" + encodeURIComponent(m);

/* ---------- Smooth scroll ---------- */
let lenis = null;
const startLenis = () => {
  if (lenis || reduce.matches || !fine.matches) return;
  lenis = new Lenis({ duration: 0.9, smoothWheel: true, prevent: (n) => !!n.closest("dialog,[data-lenis-prevent]") });
  lenis.on("scroll", ScrollTrigger.update);
};
const raf = (t) => lenis?.raf(t * 1000);
gsap.ticker.add(raf);
gsap.ticker.lagSmoothing(0);
startLenis();
const scrollToEl = (el, offset = -80) => {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.2 });
  else el.scrollIntoView({ behavior: motionOff() ? "auto" : "smooth" });
};
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.hasAttribute("data-talk")) return;
  const id = a.getAttribute("href");
  if (id.length < 2) return;
  const el = $(id);
  if (!el) return;
  e.preventDefault();
  closeMenu();
  scrollToEl(el, id === "#top" ? 0 : -80);
});

/* ---------- Header, progress, active nav ---------- */
const header = $(".header");
const progress = $(".scroll-progress");
const floatTalk = $(".float-talk");
let talkVisible = false;
const onScroll = () => {
  const y = scrollY;
  header.classList.toggle("scrolled", y > 40);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  floatTalk.classList.toggle("show", y > innerHeight * 0.9 && !talkVisible);
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();
new IntersectionObserver(([e]) => { talkVisible = e.isIntersecting; onScroll(); }, { threshold: 0.15 }).observe($("#talk"));
const navLinks = $$(".header nav a");
const spy = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }),
  { rootMargin: "-45% 0px -50% 0px" },
);
["need", "premiere", "work", "spotlight", "property", "films"].forEach((id) => spy.observe($("#" + id)));

/* ---------- Menu ---------- */
const menu = $(".menu-button"), nav = $("#navigation");
function closeMenu() { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); menu.setAttribute("aria-label", "Open menu"); }
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

/* ---------- Hero ---------- */
const heroVideo = $(".hero-video");
if (matchMedia("(max-aspect-ratio: 4/5)").matches) heroVideo.poster = heroVideo.dataset.posterPortrait;
const heroSync = () => {
  if (motionOff() || document.hidden || $("#theatre").open) return heroVideo.pause();
  if (!heroVideo.src) {
    const tall = matchMedia("(max-aspect-ratio: 4/5)").matches;
    if (tall) heroVideo.poster = heroVideo.dataset.posterPortrait;
    heroVideo.src = tall ? heroVideo.dataset.srcPortrait : heroVideo.dataset.src;
  }
  heroVideo.play().catch(() => {});
};
let heroOn = true;
new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; heroOn ? heroSync() : heroVideo.pause(); }).observe($(".hero"));
addEventListener("load", heroSync);
document.addEventListener("visibilitychange", () => heroOn && heroSync());
document.addEventListener("theatre-closed", () => heroOn && heroSync());
const hero = $(".hero");
if (fine.matches) {
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    hero.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
  }, { passive: true });
}

/* ---------- Motion toggle ---------- */
const toggle = $(".motion-toggle");
toggle.addEventListener("click", () => {
  const paused = document.body.classList.toggle("motion-paused");
  toggle.setAttribute("aria-pressed", String(paused));
  toggle.textContent = paused ? "Play motion" : "Pause motion";
  if (paused) { lenis?.destroy(); lenis = null; } else startLenis();
  heroSync();
});

/* ---------- Magnetic buttons + card spotlight ---------- */
if (fine.matches) {
  $$(".magnetic").forEach((b) => {
    const x = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }), y = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
    b.addEventListener("pointermove", (e) => {
      if (motionOff()) return;
      const r = b.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.25);
      y((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener("pointerleave", () => { x(0); y(0); });
  });
  $$(".need-card").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty("--x", px * 100 + "%");
      c.style.setProperty("--y", py * 100 + "%");
      if (!motionOff()) gsap.to(c, { rotationX: (0.5 - py) * 4, rotationY: (px - 0.5) * 5, transformPerspective: 900, duration: 0.4, ease: "power2.out", overwrite: "auto" });
    });
    c.addEventListener("pointerleave", () => gsap.to(c, { rotationX: 0, rotationY: 0, duration: 0.6, ease: "power3.out", clearProps: "transform" }));
  });
}

/* ---------- Story: an idea, wrapped like a gift ---------- */
(() => {
  const steps = $$(".story-steps li");
  const count = $(".story-count b");
  const setStep = (i) => { steps.forEach((s, k) => s.classList.toggle("active", k === i)); count.textContent = String(i + 1).padStart(2, "0"); };
  steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: "top 60%", end: "bottom 60%", onToggle: (st) => st.isActive && setStep(i) }));
  $$("#gift .draw").forEach((p) => p.setAttribute("pathLength", "1"));
  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".story-steps", start: "top 65%", end: "bottom 70%", scrub: 0.6 } });
  tl.fromTo(".g-spark", { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1.4, opacity: 1, duration: 0.6 })
    .to(".g-glow", { opacity: 0.6, duration: 0.6 }, 0)
    .to(".g-spark", { y: -30, duration: 0.4 }, 0.6)
    .to(".g-sketch .draw", { strokeDashoffset: 0, duration: 1, stagger: 0.15 }, 0.8)
    .to(".g-spark", { scale: 0.7, opacity: 0.5, duration: 0.5 }, 1.2)
    .to(".g-box", { opacity: 1, duration: 0.5 }, 2)
    .to(".g-sketch", { opacity: 0, duration: 0.4 }, 2.2)
    .fromTo(".g-box .ribbon", { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: 0.5 }, 2.2)
    .fromTo(".g-lid", { opacity: 0, y: -80 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 2.4)
    .fromTo(".bow", { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(2)" }, 3)
    .to(".g-spark", { opacity: 0, duration: 0.2 }, 3)
    .to(".g-lid", { y: -46, rotation: -8, transformOrigin: "20% 100%", duration: 0.6 }, 3.5)
    .to(".g-rays path", { opacity: 1, duration: 0.4 }, 3.6)
    .fromTo(".g-out circle", { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1.4, duration: 0.5, stagger: 0.05 }, 3.6)
    .to(".g-glow", { opacity: 1, duration: 0.5 }, 3.6);
})();

/* ---------- Premiere ---------- */
const stage = $(".prem-stage");
const screens = $$(".prem-screen");
const titles = $$(".prem-title");
const tabs = $$(".prem-tabs button");
let premIndex = 0, premST = null, stageOn = false;
function setFilm(i) {
  if (i === premIndex && screens[i].classList.contains("active")) return;
  premIndex = i;
  stage.dataset.genre = screens[i].dataset.genre;
  screens.forEach((s, k) => s.classList.toggle("active", k === i));
  titles.forEach((t, k) => t.classList.toggle("active", k === i));
  tabs.forEach((t, k) => { t.classList.toggle("active", k === i); t.setAttribute("aria-selected", String(k === i)); });
  premLoops();
}
function premLoops() {
  screens.forEach((s, k) => {
    const v = $("video", s);
    if (k === premIndex && stageOn && !motionOff() && !document.hidden && !$("#theatre").open) {
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => s.classList.add("live")).catch(() => {});
    } else v.pause();
  });
}
new IntersectionObserver(([e]) => { stageOn = e.isIntersecting; premLoops(); }, { threshold: 0.3 }).observe(stage);
document.addEventListener("visibilitychange", premLoops);
document.addEventListener("theatre-closed", premLoops);
new MutationObserver(premLoops).observe(document.body, { attributes: true, attributeFilter: ["class"] });
$(".prem-play").addEventListener("click", () => openFilm(screens[premIndex].dataset.film, true));
$(".prem-screens").addEventListener("click", () => openFilm(screens[premIndex].dataset.film, true));
tabs.forEach((t, i) => t.addEventListener("click", () => {
  if (premST) {
    const y = premST.start + ((i + 0.35) / 3) * (premST.end - premST.start);
    lenis ? lenis.scrollTo(y, { duration: 1 }) : scrollTo({ top: y, behavior: "smooth" });
  } else setFilm(i);
}));
// Swipe between films on touch screens.
let sx = null;
stage.addEventListener("pointerdown", (e) => (sx = e.clientX));
stage.addEventListener("pointerup", (e) => {
  if (sx === null || premST) return;
  const dx = e.clientX - sx; sx = null;
  if (Math.abs(dx) > 50) setFilm((premIndex + (dx < 0 ? 1 : 2)) % 3);
});
let autoTimer = 0;
function setupPremiere(pin) {
  teardownPremiere();
  if (pin) {
    premST = ScrollTrigger.create({
      trigger: ".prem-pin", start: "top 84px", end: "+=220%", pin: true, anticipatePin: 1,
      onUpdate: (st) => {
        const p = st.progress * 3;
        const i = Math.min(2, Math.floor(p));
        setFilm(i);
        tabs[i].style.setProperty("--seg", Math.min(1, p - i).toFixed(3));
      },
      onToggle: (st) => $(".prem-pin").classList.toggle("pinned", st.isActive),
    });
  } else {
    // Without pinning, films rotate on their own while the stage is visible.
    autoTimer = setInterval(() => { if (stageOn && !motionOff() && !$("#theatre").open) setFilm((premIndex + 1) % 3); }, 7000);
  }
}
function teardownPremiere() { premST?.kill(); premST = null; clearInterval(autoTimer); $(".prem-pin").classList.remove("pinned"); }

/* ---------- Scroll animations ---------- */
const mm = gsap.matchMedia();
mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 801px)", tall: "(min-height: 640px)" }, ({ conditions }) => {
  const { motion, wide, tall } = conditions;
  if (motion) {
    // Hero intro and scroll-out: the film recedes into a framed screen.
    gsap.from(".hero h1 .line", { yPercent: 60, opacity: 0, rotationX: -20, transformOrigin: "50% 100%", duration: 1.2, stagger: 0.14, ease: "power4.out", delay: 0.15 });
    gsap.from(".hero-chips,.hero-sub,.hero-actions,.hero-foot", { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", delay: 0.5 });
    gsap.to(".hero-film", { scale: 0.9, borderRadius: 36, yPercent: 6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero-inner", { yPercent: -18, opacity: 0.1, ease: "none", scrollTrigger: { trigger: ".hero", start: "20% top", end: "bottom top", scrub: true } });

    // Section headings and cards rise in.
    $$(".sec-head").forEach((h) => gsap.from(h.children, { y: 50, opacity: 0, duration: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: h, start: "top 85%", once: true } }));
    ScrollTrigger.batch(".need-card, .case-gallery figure, .faq details, .direct, .vp-steps li", {
      start: "top 90%", once: true,
      onEnter: (els) => gsap.fromTo(els, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.08, ease: "power3.out", overwrite: "auto", clearProps: "transform,opacity" }),
    });

    // Client work: the cover settles, the phone rises into place.
    gsap.fromTo(".vp-cover > img", { scale: 1.16 }, { scale: 1.04, ease: "none", scrollTrigger: { trigger: ".vp-cover", start: "top bottom", end: "bottom top", scrub: 0.6 } });
    gsap.from(".vp-cover-copy > *", { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".vp-cover", start: "top 70%", once: true } });
    gsap.fromTo(".vp-phone", { y: 90, rotation: -4, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 1.3, ease: "power4.out", scrollTrigger: { trigger: ".vp-tour", start: "top 80%", once: true } });
    // Spotlight: the vertical film swings upright as it arrives.
    gsap.fromTo(".spot-frame", { rotationY: wide ? -22 : 0, rotationX: 8, scale: 0.88 }, { rotationY: 0, rotationX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".spot", start: "top 90%", end: "top 30%", scrub: 0.6 } });
    gsap.from(".spot-copy > *", { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".spot-copy", start: "top 80%", once: true } });
    gsap.from(".footer-big", { yPercent: 30, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".footer", start: "top 85%", once: true } });
  }
  setupPremiere(wide && tall && motion);
  return () => teardownPremiere();
});

/* ---------- Vraj Platinum app tour ---------- */
(() => {
  const tour = $(".vp-tour");
  if (!tour) return;
  const shots = $$(".vp-screens img", tour), steps = $$(".vp-steps button", tour);
  const DUR = 5000;
  tour.style.setProperty("--vp-dur", DUR + "ms");
  let i = 0, timer = 0, on = false;
  const go = (n, user) => {
    i = (n + shots.length) % shots.length;
    shots.forEach((s, k) => s.classList.toggle("on", k === i));
    steps.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", String(k === i)); });
    // restart the progress bar
    const bar = steps[i].querySelector("i"); bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "";
    if (matchMedia("(max-width: 900px)").matches && user !== "scroll") {
      const rail = steps[i].closest("ol");
      rail.scrollTo({ left: steps[i].parentElement.offsetLeft - (rail.clientWidth - steps[i].parentElement.clientWidth) / 2, behavior: motionOff() ? "auto" : "smooth" });
    }
    schedule(user ? 9000 : DUR);
  };
  const schedule = (ms) => {
    clearTimeout(timer);
    const paused = motionOff() || !on || document.hidden;
    tour.classList.toggle("vp-paused", paused);
    if (!paused) timer = setTimeout(() => go(i + 1), ms);
  };
  steps.forEach((b, k) => b.addEventListener("click", () => go(k, true)));
  // Swipe the phone to change screens.
  let sx = null;
  const phone = $(".vp-phone", tour);
  phone.addEventListener("pointerdown", (e) => (sx = e.clientX));
  phone.addEventListener("pointerup", (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1), true); });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; schedule(DUR); }, { threshold: 0.35 }).observe(tour);
  document.addEventListener("visibilitychange", () => schedule(DUR));
  new MutationObserver(() => schedule(DUR)).observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();

/* ---------- Spotlight film ---------- */
(() => {
  const frame = $(".spot-frame");
  if (!frame) return;
  const v = $("video", frame);
  let on = false;
  const sync = () => {
    if (!on || motionOff() || document.hidden || $("#theatre").open) return v.pause();
    if (!v.src) v.src = v.dataset.src;
    v.play().then(() => frame.classList.add("live")).catch(() => {});
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; sync(); }, { threshold: 0.3 }).observe(frame);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("theatre-closed", sync);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();

/* ---------- Count-up facts ---------- */
$$(".vp-facts b").forEach((b) => {
  const raw = b.textContent, m = raw.match(/\d+/);
  if (!m) return;
  const n = +m[0];
  ScrollTrigger.create({ trigger: b, start: "top 90%", once: true, onEnter: () => {
    if (motionOff()) return;
    const o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.6, ease: "power2.out", onUpdate: () => (b.textContent = raw.replace(m[0], Math.round(o.v))) });
  } });
});

/* ---------- Contact routing ---------- */
const form = $("#brief-form");
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-talk]");
  if (!a) return;
  e.preventDefault();
  const want = a.dataset.talk;
  const radio = $$('input[name="service"]', form).find((r) => r.value === want);
  if (radio) radio.checked = true;
  else {
    const custom = $$('input[name="service"]', form).find((r) => want.toLowerCase().includes(r.value.split(" ")[0].toLowerCase()));
    if (custom) custom.checked = true;
    const t = form.elements.context;
    if (!t.value) t.value = "I’m interested in: " + want + ". ";
  }
  scrollToEl($("#talk"));
  setTimeout(() => { form.classList.remove("flash"); void form.offsetWidth; form.classList.add("flash"); form.elements.name.focus({ preventScroll: true }); }, lenis ? 1100 : 500);
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(form);
  location.assign(wa(`Hi Smit! I’m ${d.get("name")}, from ${d.get("business")}.\n\nI need: ${d.get("service")}.\n\n${d.get("context")}\n\nCan we talk about the options?`));
});

/* ---------- Privacy ---------- */
const info = $("#info-dialog");
$("#privacy-open").addEventListener("click", () => {
  $("#info-content").innerHTML = '<span class="kicker">CLEAR FROM THE START</span><h2 id="info-title">Privacy &amp; project terms</h2><h3>Your information</h3><p>This website does not store form submissions, collect payments or use analytics cookies. The contact form prepares a WhatsApp message for you to review and send. WhatsApp and our hosting provider process information under their own policies; hosting may keep technical access logs.</p><h3>When you contact us</h3><p>Information you send by WhatsApp or email is used only to discuss your enquiry and deliver agreed work. Questions: smitkapadiya.work@gmail.com.</p><h3>Projects</h3><p>Scope, timeline, cost, revisions and payment terms are agreed in writing before work begins. Results, reach and sales are not guaranteed.</p><h3>Creative permissions</h3><p>Avatar and human-clone work needs the depicted person’s permission. Supply only assets you have the rights to use. AI presenters are not real customer endorsements, and product claims need your approval.</p>';
  info.showModal();
});
$(".dialog-close", info).addEventListener("click", () => info.close());
info.addEventListener("click", (e) => e.target === info && info.close());

$("#year").textContent = new Date().getFullYear();
document.fonts?.ready.then(() => ScrollTrigger.refresh());
addEventListener("load", () => ScrollTrigger.refresh());
