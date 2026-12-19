// Generates the static SEO pages, sitemap.xml, robots.txt and llms.txt for kapadiya.tech.
// Run from the repo root:  node seo/build-pages.mjs   (then npm run build)
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./content.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { SITE, BRAND, films, services, steps } = C;
const ORG = `${SITE}/#org`;
const PERSON = `${SITE}/about/#smit`;
const WEBSITE = `${SITE}/#website`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wa = (m) => `https://wa.me/${C.WA}?text=${encodeURIComponent(`Hi Smit! I'd like to discuss: ${m}`)}`;
const iso = (s) => { const m = Math.floor(s / 60), r = Math.round(s % 60); return `PT${m ? m + "M" : ""}${r}S`; };
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const film = (id) => films.find((f) => f.id === id);
const svc = (slug) => services.find((s) => s.slug === slug);
// each related-service card opens with that service's own still (480/800 WebP)
const CARD_IMG = { "ai-ad-films": "ads", "ai-ugc-ads": "ugc", "pinyoursite-3d-real-estate": "property", "ai-avatar-videos": "avatar", "ai-fashion-models-try-on": "fashion", "websites-ai-automation": "systems", "ai-music-videos-short-films": "story" };
const relCard = (r) => {
  const k = CARD_IMG[r.slug];
  const img = k ? `<img src="/images/need/${k}-480.webp" srcset="/images/need/${k}-480.webp 480w, /images/need/${k}-800.webp 800w" sizes="(max-width: 700px) 92vw, 360px" width="480" height="300" alt="" loading="lazy" decoding="async" />` : "";
  return `<a href="/services/${r.slug}/">${img}<strong>${esc(r.name)}</strong><span>${esc(r.description)}</span></a>`;
};

/* ---------- Shared structured data ---------- */
export const orgNode = {
  "@type": ["Organization", "ProfessionalService"],
  "@id": ORG,
  name: BRAND,
  alternateName: ["Kapadiya Tech Labs", "KAPADIYA TECH LABS", "Kapadiya.tech"],
  url: `${SITE}/`,
  logo: { "@type": "ImageObject", url: `${SITE}/apple-touch-icon.png` },
  image: `${SITE}/og-image.jpg`,
  description: "Independent AI studio in Surat, India making AI ad films, UGC video ads, AI avatar videos, AI fashion model photoshoots, PinYourSite 3D real-estate experiences, websites and AI automation for clients worldwide.",
  slogan: "We make ideas impossible to ignore.",
  foundingDate: "2026-01",
  founder: { "@id": PERSON },
  telephone: C.PHONE,
  email: C.EMAIL,
  address: { "@type": "PostalAddress", addressLocality: "Surat", addressRegion: "Gujarat", postalCode: "395010", addressCountry: "IN" },
  areaServed: [{ "@type": "City", name: "Surat" }, { "@type": "State", name: "Gujarat" }, { "@type": "Country", name: "India" }, "Worldwide"],
  knowsLanguage: ["en", "hi", "gu"],
  contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: C.PHONE, email: C.EMAIL, availableLanguage: ["English", "Hindi", "Gujarati"], areaServed: "Worldwide" },
  sameAs: [C.LINKEDIN],
  knowsAbout: ["AI ad films", "AI video production", "UGC video ads", "AI avatar videos", "AI model photoshoots", "Virtual try-on", "3D real-estate websites", "Interactive plot maps", "AI music videos", "Website development", "WhatsApp automation", "AI business automation"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Kapadiya Tech Labs services",
    itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@id": `${SITE}/services/${s.slug}/#service` } })),
  },
};
export const personNode = {
  "@type": "Person",
  "@id": PERSON,
  name: C.FOUNDER,
  jobTitle: "Founder & AI Generalist",
  worksFor: { "@id": ORG },
  url: `${SITE}/about/`,
  image: `${SITE}/images/smit-kapadiya.webp`,
  sameAs: [C.LINKEDIN],
  homeLocation: { "@type": "Place", name: "Surat, Gujarat, India" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "CHARUSAT (Charotar University of Science and Technology)" },
  knowsAbout: ["AI filmmaking", "AI automation", "3D real-estate experiences", "Generative AI workflows"],
};
export const websiteNode = { "@type": "WebSite", "@id": WEBSITE, url: `${SITE}/`, name: BRAND, publisher: { "@id": ORG }, inLanguage: "en-IN" };

const videoNode = (f) => ({
  "@type": "VideoObject",
  "@id": `${SITE}/films/${f.id}/#video`,
  name: `${f.title} — ${f.genre} by ${BRAND}`,
  description: f.summary,
  thumbnailUrl: [`${SITE}/media/${f.id}.webp`],
  uploadDate: `${f.uploaded}T10:00:00+05:30`,
  duration: iso(f.duration),
  contentUrl: `${SITE}/media/${f.id}.mp4`,
  width: f.w, height: f.h,
  inLanguage: f.id === "pys-faayda" ? ["hi", "gu"] : "en",
  creator: { "@id": ORG },
  publisher: { "@id": ORG },
  isFamilyFriendly: true,
});

const crumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE}${path}` })),
});
const faqNode = (url, faqs) => ({
  "@type": "FAQPage", "@id": `${url}#faq`,
  mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});
const pageNode = (url, title, description, extra = {}) => ({
  "@type": "WebPage", "@id": `${url}#webpage`, url, name: title, description,
  isPartOf: { "@id": WEBSITE }, about: { "@id": ORG }, inLanguage: "en-IN", dateModified: C.UPDATED, ...extra,
});

/* ---------- Layout ---------- */
const head = ({ path, title, description, image = "/og-image.jpg", type = "website", graph }) => `<!doctype html>
<html lang="en-IN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="theme-color" content="#0b0d12" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
    <link rel="canonical" href="${SITE}${path}" />
    <link rel="icon" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="preload" href="/fonts/manrope-800.woff2" as="font" type="font/woff2" crossorigin />
    <meta property="og:site_name" content="${BRAND}" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:type" content="${type}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${SITE}${path}" />
    <meta property="og:image" content="${SITE}${image}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${SITE}${image}" />
    <link rel="stylesheet" href="/seo/pages.css" />
    <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>
  </head>
  <body>
    <a class="skip" href="#main">Skip to content</a>
${header()}
    <main id="main">`;

const header = () => `    <header class="hd">
      <a class="brand" href="/" aria-label="${BRAND} home"><img src="/images/brand-eye.svg" width="44" height="35" alt="" /><span>KAPADIYA <b>TECH LABS</b></span></a>
        <nav class="nav" aria-label="Main navigation">
          <a href="/services/">Services</a>
          <a href="/services/pinyoursite-3d-real-estate/">PinYourSite</a>
          <a href="/case-studies/vraj-platinum/">Client work</a>
          <a href="/films/">Films</a>
          <a href="/about/">About</a>
          <a class="hd-cta" href="/#talk">Let’s talk ↗</a>
        </nav>
    </header>`;

const footer = () => `    </main>
    <footer class="ft">
      <a class="ft-big" href="/#talk">Let’s make <em>something move.</em> ↗</a>
      <div class="ft-grid">
        <div>
          <a class="brand" href="/"><img src="/images/brand-eye.svg" width="44" height="35" alt="" /><span>KAPADIYA <b>TECH LABS</b></span></a>
          <p>Independent AI studio for films, 3D property experiences and automation. Surat, Gujarat, India — working worldwide.</p>
          <p><a href="tel:${C.PHONE}">${C.PHONE_DISPLAY}</a><br /><a href="mailto:${C.EMAIL}">${C.EMAIL}</a><br /><a href="https://wa.me/${C.WA}" rel="noopener">WhatsApp</a> · <a href="${C.LINKEDIN}" rel="noopener me">LinkedIn</a></p>
        </div>
        <nav aria-label="Services"><h2>Services</h2>${services.map((s) => `<a href="/services/${s.slug}/">${esc(s.name)}</a>`).join("")}</nav>
        <nav aria-label="Studio"><h2>Studio</h2><a href="/case-studies/vraj-platinum/">Vraj Platinum case study</a><a href="/films/">All films</a><a href="/about/">About Smit Kapadiya</a><a href="/ai-video-production-surat/">AI video production in Surat</a><a href="/privacy/">Privacy &amp; project terms</a></nav>
      </div>
      <p class="ft-bottom">© 2026 ${BRAND.toUpperCase()} · SURAT, GUJARAT, INDIA</p>
    </footer>
  </body>
</html>
`;

const breadcrumbHtml = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([n, p], i) => i === items.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${p}">${esc(n)}</a></li>`).join("")}</ol></nav>`;

const filmCard = (f) => `<a class="film-card" href="/films/${f.id}/"><img src="/media/${f.id}.webp" alt="${esc(f.title)} — ${esc(f.genre)} by ${BRAND}" loading="lazy" width="${f.w}" height="${f.h}" style="aspect-ratio:${f.w}/${f.h}" /><span><small>${esc(f.genre)} · ${mmss(f.duration)}</small><strong>${esc(f.title)}</strong></span></a>`;

const faqHtml = (faqs) => `<section class="sec faq" aria-labelledby="faq-h"><h2 id="faq-h">Questions people ask</h2>${faqs.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join("")}</section>`;

const ctaHtml = (talk, h = "Tell us what you need") => `<section class="sec cta"><h2>${esc(h)}</h2><p>No fixed packages and no price lists — tell us your goal and we’ll come back with options that fit your timeline and budget.</p><div class="btns"><a class="btn btn-accent" href="${wa(talk)}" rel="noopener">Chat on WhatsApp ↗</a><a class="btn btn-line" href="tel:${C.PHONE}">Call ${C.PHONE_DISPLAY}</a><a class="btn btn-line" href="mailto:${C.EMAIL}">Email us</a></div></section>`;

const stepsHtml = () => `<section class="sec"><h2>How a project works</h2><ol class="steps">${steps.map(([h, p], i) => `<li><b>0${i + 1}</b><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol></section>`;

const write = (path, html) => {
  const file = join(ROOT, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  return path;
};
const pages = [];

/* ---------- Service pages ---------- */
for (const s of services) {
  const path = `/services/${s.slug}/`;
  const url = `${SITE}${path}`;
  const bc = [["Home", "/"], ["Services", "/services/"], [s.name, path]];
  const fs = s.films.map(film);
  const graph = [
    orgNode, websiteNode,
    pageNode(url, s.title, s.description, { breadcrumb: { "@id": `${url}#crumbs` }, primaryImageOfPage: `${SITE}${s.image}`, mainEntity: { "@id": `${url}#service` } }),
    { ...crumbs(bc), "@id": `${url}#crumbs` },
    { "@type": "Service", "@id": `${url}#service`, name: s.name, serviceType: s.serviceType, description: s.lead, provider: { "@id": ORG }, areaServed: ["Surat", "Gujarat", "India", "Worldwide"], url, image: `${SITE}${s.image}`, audience: { "@type": "BusinessAudience", name: s.forWho.join("; ") }, availableChannel: { "@type": "ServiceChannel", serviceUrl: url, servicePhone: C.PHONE } },
    faqNode(url, s.faqs),
    ...fs.map(videoNode),
  ];
  write(path, head({ path, title: s.title, description: s.description, image: s.image, graph }) + `
      ${breadcrumbHtml(bc)}
      <section class="hero">
        <div class="hero-copy">
          <span class="kicker">${esc(s.kicker)}</span>
          <h1>${esc(s.h1)}</h1>
          <p class="lead">${esc(s.lead)}</p>
          <div class="btns"><a class="btn btn-accent" href="${wa(s.talk)}" rel="noopener">Talk about this on WhatsApp ↗</a><a class="btn btn-line" href="#faq-h">Read the FAQ</a></div>
        </div>
        <figure class="hero-img"><img src="${s.image}" alt="${esc(s.imageAlt)}" width="${s.iw}" height="${s.ih}" fetchpriority="high" /></figure>
      </section>
      <section class="sec two">
        <div><h2>What you get</h2><ul class="ticks">${s.deliver.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>
        <div><h2>Who it’s for</h2><ul class="ticks">${s.forWho.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>
      </section>
      <section class="sec"><h2>Why ${esc(BRAND)} for ${esc(s.name.split(" — ")[0])}</h2><div class="cards">${s.why.map(([h, p]) => `<article><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div></section>
      ${s.caseStudy ? `<section class="sec case-teaser"><img src="/work/vraj-desktop.webp" alt="Vraj Platinum PinYourSite explorer on a desktop browser with the tower picker" width="1440" height="900" loading="lazy" /><div><span class="kicker">LIVE CLIENT WORK</span><h2>Vraj Platinum, Surat — 336 homes in 3D</h2><p>Six G+14 towers by Vraj Group in Sarthana, mapped flat by flat with availability, balcony views and WhatsApp enquiries in three languages.</p><div class="btns"><a class="btn btn-accent" href="/case-studies/vraj-platinum/">Read the case study</a><a class="btn btn-line" href="https://pinyoursite-kapadiya.vercel.app" rel="noopener">Explore the plots demo ↗</a><a class="btn btn-line" href="/apartments/">Explore the apartments demo ↗</a></div></div></section>` : ""}
      ${fs.length ? `<section class="sec"><h2>Films from the studio</h2><div class="film-grid">${fs.map(filmCard).join("")}</div><p class="note">AI-generated creative showcase. AI presenters are not customer endorsements.</p></section>` : ""}
      ${stepsHtml()}
      ${faqHtml(s.faqs)}
      <section class="sec"><h2>Related services</h2><div class="related">${s.related.map(svc).map((r) => relCard(r)).join("")}</div></section>
      ${ctaHtml(s.talk)}
` + footer());
  pages.push({ path, priority: "0.9", images: [s.image], videos: fs });
}

/* ---------- Services hub ---------- */
{
  const path = "/services/";
  const url = `${SITE}${path}`;
  const title = "AI Studio Services: Ad Films, UGC Ads, 3D Real Estate & Automation";
  const description = "Every service from Kapadiya Tech Labs, Surat: AI ad films, UGC video ads, PinYourSite 3D property websites, AI avatars, AI model photoshoots, websites and AI automation.";
  const bc = [["Home", "/"], ["Services", path]];
  const graph = [orgNode, websiteNode, pageNode(url, title, description, { "@type": "CollectionPage" }), crumbs(bc),
    { "@type": "ItemList", itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/services/${s.slug}/`, name: s.name })) }];
  write(path, head({ path, title, description, graph }) + `
      ${breadcrumbHtml(bc)}
      <section class="hero solo"><div class="hero-copy"><span class="kicker">SERVICES</span><h1>AI films, 3D property experiences and automation — one studio</h1><p class="lead">${esc(BRAND)} is an independent AI studio in Surat, India. We make AI ad films and UGC ads, build PinYourSite 3D experiences for real-estate developers, create AI avatars and AI model photoshoots, and build websites and automation for businesses in India and worldwide.</p></div></section>
      <section class="sec"><div class="svc-grid">${services.map((s) => `<a class="svc" href="/services/${s.slug}/"><img src="${s.image}" alt="" width="${s.iw}" height="${s.ih}" loading="lazy" /><span class="kicker">${esc(s.kicker)}</span><h2>${esc(s.name)}</h2><p>${esc(s.description)}</p><b>Learn more →</b></a>`).join("")}</div></section>
      ${stepsHtml()}
      ${ctaHtml("Not sure yet — help me choose", "Not sure which one you need?")}
` + footer());
  pages.push({ path, priority: "0.9" });
}

/* ---------- Case study ---------- */
{
  const cs = C.caseStudy;
  const path = `/case-studies/${cs.slug}/`;
  const url = `${SITE}${path}`;
  const bc = [["Home", "/"], ["Vraj Platinum case study", path]];
  const graph = [orgNode, websiteNode, pageNode(url, cs.title, cs.description, { primaryImageOfPage: `${SITE}/work/vraj-night.webp` }), crumbs(bc),
    { "@type": "CreativeWork", "@id": `${url}#work`, name: "Vraj Platinum — PinYourSite 3D residence explorer", description: cs.lead, creator: { "@id": ORG }, sponsor: { "@type": "Organization", name: "Vraj Group" }, url: cs.live, image: `${SITE}/work/vraj-desktop.webp`, locationCreated: { "@type": "Place", name: "Sarthana, Surat, Gujarat, India" }, isBasedOn: { "@id": `${SITE}/services/pinyoursite-3d-real-estate/#service` } }];
  write(path, head({ path, title: cs.title, description: cs.description, image: "/work/vraj-night.webp", type: "article", graph }) + `
      ${breadcrumbHtml(bc)}
      <section class="hero"><div class="hero-copy"><span class="kicker">CASE STUDY · VRAJ GROUP · SARTHANA, SURAT</span><h1>${esc(cs.h1)}</h1><p class="lead">${esc(cs.lead)}</p><div class="btns"><a class="btn btn-accent" href="${cs.live}" rel="noopener">Open the live site ↗</a><a class="btn btn-line" href="${wa("A PinYourSite explorer like Vraj Platinum")}" rel="noopener">Want this for your project?</a></div></div>
        <figure class="hero-img"><img src="/work/vraj-night.webp" alt="The Vraj Platinum towers lit up at dusk" width="1600" height="876" fetchpriority="high" /></figure></section>
      <section class="sec"><ul class="facts">${cs.facts.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join("")}</ul></section>
      <section class="sec two">
        <div><h2>The challenge</h2><p>With six towers and 336 homes, a printed brochure can’t tell a buyer which flat is still free, which way it faces or what they’ll see from the balcony. Most buyers needed a site visit just to understand the project — and many NRI and out-of-town buyers can’t visit at all.</p></div>
        <div><h2>What we built</h2><ul class="ticks"><li>The whole project in 3D on the real road, by day or night, with a drone-style tour</li><li>A tower, floor and flat picker with live availability for every home</li><li>Balcony view mode showing the real outlook from the chosen height</li><li>Sample flat, interior walkthrough, gallery, location, specifications and brochure</li><li>An EMI calculator and a one-tap WhatsApp enquiry that names the exact flat</li><li>English, ગુજરાતી and हिन्दी, switchable by the buyer</li></ul></div>
      </section>
      <section class="sec"><h2>Inside the explorer</h2><div class="shots"><figure><img src="/work/vraj-app-explore.webp" alt="Vraj Platinum app: the six towers in 3D with tower labels" width="660" height="1428" loading="lazy" /><figcaption>See the whole site in 3D</figcaption></figure><figure><img src="/work/vraj-app-homes.webp" alt="Vraj Platinum app: tower picker showing available flats per tower" width="660" height="1428" loading="lazy" /><figcaption>Pick a tower and a flat</figcaption></figure><figure><img src="/work/vraj-app-balcony.webp" alt="Vraj Platinum app: balcony view mode from the 14th floor" width="660" height="1428" loading="lazy" /><figcaption>Stand on the balcony</figcaption></figure><figure><img src="/work/vraj-app-more.webp" alt="Vraj Platinum app: menu with all 336 homes, sample flat, gallery, location and brochure" width="660" height="1428" loading="lazy" /><figcaption>Everything a buyer asks</figcaption></figure></div>
      <p class="note">Project renders courtesy of Vraj Group. Explorer built by PinYourSite, ${esc(BRAND)}.</p></section>
      <section class="sec two"><div><h2>Why it matters for developers</h2><p>Buyers arrive at the sales office having already chosen a tower, a floor and a view — so the conversation starts with “is this flat still available?” rather than “where is the project?”. The same link works on WhatsApp, Instagram, a QR code on a hoarding or a tablet in the sales office.</p></div><div><h2>Get PinYourSite for your project</h2><p>PinYourSite works for plotted developments, apartment towers, row houses and villas. <a href="/services/pinyoursite-3d-real-estate/">See what PinYourSite includes →</a></p></div></section>
      ${ctaHtml("A PinYourSite explorer like Vraj Platinum", "Want this for your project?")}
` + footer());
  pages.push({ path, priority: "0.8", images: ["/work/vraj-night.webp", "/work/vraj-desktop.webp"] });
}

/* ---------- Films hub + film pages ---------- */
{
  const path = "/films/";
  const url = `${SITE}${path}`;
  const title = "AI Films & Ad Showcase — The Kapadiya Tech Labs Screening Room";
  const description = "Watch AI ad films, UGC-style ads and PinYourSite real-estate films made by Kapadiya Tech Labs in Surat — documentary, drama, heist and action, all made with AI.";
  const bc = [["Home", "/"], ["Films", path]];
  const graph = [orgNode, websiteNode, pageNode(url, title, description, { "@type": "CollectionPage" }), crumbs(bc),
    { "@type": "ItemList", itemListElement: films.map((f, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/films/${f.id}/`, name: f.title })) }];
  write(path, head({ path, title, description, graph }) + `
      ${breadcrumbHtml(bc)}
      <section class="hero solo"><div class="hero-copy"><span class="kicker">THE SCREENING ROOM</span><h1>AI films and ads made by ${esc(BRAND)}</h1><p class="lead">Ten films from our Surat studio — ad films, UGC-style ads, real-estate films and a 13-second action spotlight. Every frame is made with AI; every idea is ours. Pick one to watch with sound.</p></div></section>
      ${["Spotlight", "PinYourSite premiere", "PinYourSite", "UGC AI ad films"].map((g) => `<section class="sec"><h2>${g === "PinYourSite" ? "PinYourSite ad films" : g === "PinYourSite premiere" ? "Premieres: three genres, one idea" : g}</h2><div class="film-grid">${films.filter((f) => f.group === g).map(filmCard).join("")}</div></section>`).join("")}
      <p class="note sec">AI-generated creative showcase. AI presenters are not customer endorsements.</p>
      ${ctaHtml("An ad film for my product", "Your product deserves a premiere too")}
` + footer());
  pages.push({ path, priority: "0.8" });

  for (const f of films) {
    const p = `/films/${f.id}/`;
    const u = `${SITE}${p}`;
    const s = svc(f.service);
    const t = `${f.title} — ${f.genre} | ${BRAND}`;
    const d = f.summary.length > 158 ? f.summary.slice(0, 155).replace(/\s\S*$/, "") + "…" : f.summary;
    const b = [["Home", "/"], ["Films", "/films/"], [f.title, p]];
    const vertical = f.h > f.w;
    write(p, head({ path: p, title: t, description: d, image: `/media/${f.id}.webp`, type: "video.other", graph: [orgNode, websiteNode, pageNode(u, t, d, { mainEntity: { "@id": `${u}#video` } }), crumbs(b), videoNode(f)] }) + `
      ${breadcrumbHtml(b)}
      <section class="watch${vertical ? " vertical" : ""}">
        <div class="player"><video controls playsinline preload="metadata" poster="/media/${f.id}.webp" width="${f.w}" height="${f.h}"><source src="/media/${f.id}.mp4" type="video/mp4" /></video></div>
        <div class="watch-copy"><span class="kicker">${esc(f.genre.toUpperCase())} · ${mmss(f.duration)}</span><h1>${esc(f.title)}</h1><p class="lead">${esc(f.summary)}</p><p>${esc(f.about)}</p>
          <dl class="meta"><div><dt>Runtime</dt><dd>${mmss(f.duration)}</dd></div><div><dt>Format</dt><dd>${vertical ? "9:16 vertical" : f.w / f.h > 2 ? "21:9 widescreen" : "16:9"}</dd></div><div><dt>Made by</dt><dd>${esc(BRAND)}, Surat</dd></div></dl>
          <div class="btns"><a class="btn btn-accent" href="${wa(`A film like "${f.title}"`)}" rel="noopener">Make a film like this ↗</a><a class="btn btn-line" href="/services/${s.slug}/">${esc(s.name)} →</a></div>
          <p class="note">AI-generated creative showcase. AI presenters are not customer endorsements.</p></div>
      </section>
      <section class="sec"><h2>More films</h2><div class="film-grid">${films.filter((x) => x.id !== f.id).slice(0, 6).map(filmCard).join("")}</div></section>
` + footer());
    pages.push({ path: p, priority: "0.6", videos: [f] });
  }
}

/* ---------- About ---------- */
{
  const path = "/about/";
  const url = `${SITE}${path}`;
  const bc = [["Home", "/"], ["About", path]];
  const graph = [orgNode, websiteNode, personNode, pageNode(url, C.about.title, C.about.description, { "@type": "AboutPage", mainEntity: { "@id": PERSON } }), crumbs(bc)];
  write(path, head({ path, title: C.about.title, description: C.about.description, image: "/images/smit-kapadiya.webp", type: "profile", graph }) + `
      ${breadcrumbHtml(bc)}
      <section class="hero"><div class="hero-copy"><span class="kicker">THE HUMAN BEHIND IT</span><h1>About Smit Kapadiya and ${esc(BRAND)}</h1><p class="lead">${esc(BRAND)} is an independent AI studio in Surat, Gujarat, founded in January 2026 by Smit Kapadiya. The studio makes AI ad films, UGC ads, AI avatar videos and AI model photoshoots, builds PinYourSite 3D experiences for real-estate developers, and creates websites and automation for businesses in India and worldwide.</p></div>
        <figure class="hero-img portrait"><img src="/images/smit-kapadiya.webp" alt="Smit Kapadiya, founder of Kapadiya Tech Labs" width="1400" height="1400" fetchpriority="high" /></figure></section>
      <section class="sec two">
        <div><h2>“Make your next move a better one.”</h2><p>I’m Smit Kapadiya — pronounced <em>Kaa-padiya</em>. I’m an AI generalist: I build real AI workflows for real businesses. That means films that bring products to life, property experiences buyers can explore from a phone, and systems that save teams hours every week.</p><p>Every project starts with your business, not with a package. We decide together what deserves to exist, then I make it — and stay with it after launch to see how people respond.</p></div>
        <div><h2>At a glance</h2><ul class="ticks"><li>Founder &amp; AI Generalist, ${esc(BRAND)} (since January 2026)</li><li>Based in Surat, Gujarat — working with clients across India and worldwide</li><li>Bachelor of Computer Applications, CHARUSAT (2022–2025)</li><li>Works in English, Hindi and Gujarati</li><li>Live client work: <a href="/case-studies/vraj-platinum/">Vraj Platinum for Vraj Group</a></li><li><a href="${C.LINKEDIN}" rel="noopener me">Smit Kapadiya on LinkedIn ↗</a></li></ul></div>
      </section>
      <section class="sec"><h2>How we work with AI — responsibly</h2><div class="cards"><article><h3>Permission first</h3><p>We only create a real person’s AI avatar or likeness with that person’s written permission.</p></article><article><h3>No fake endorsements</h3><p>AI presenters are not real customers, and we never present them as reviews or testimonials.</p></article><article><h3>You approve every claim</h3><p>Product claims, prices and promises in your ads always come from you and need your approval.</p></article></div></section>
      ${ctaHtml("I'd like to talk to Smit", "Talk to Smit")}
` + footer());
  pages.push({ path, priority: "0.7", images: ["/images/smit-kapadiya.webp"] });
}

/* ---------- Local landing page: Surat ---------- */
{
  const L = C.local;
  const path = `/${L.slug}/`;
  const url = `${SITE}${path}`;
  const bc = [["Home", "/"], ["AI video production in Surat", path]];
  const faqs = [
    ["Is there an AI video production company in Surat?", `Yes — ${BRAND} is an independent AI studio in Surat, Gujarat. We make AI ad films, UGC-style video ads, AI avatar videos and AI model photoshoots, and we build PinYourSite 3D websites for real-estate projects.`],
    ["Can you shoot AI product photos for Surat textile and saree brands?", "Yes. We put your real sarees, kurtis and other garments on AI models without a studio shoot, keeping the colour and print true to the product."],
    ["Do you make 3D websites for Surat real-estate projects?", "Yes. PinYourSite is our 3D plot map and apartment explorer. Vraj Platinum in Sarthana, Surat — six G+14 towers, 336 homes — is a live example."],
    ["Can we meet in person in Surat?", "Yes, for Surat clients we can meet in person. Most projects run over WhatsApp, calls and email, which is how we also work with clients outside Gujarat."],
    ["Do you make ads in Gujarati and Hindi?", "Yes. We make films, ads and voice-overs in Gujarati, Hindi and English."],
  ];
  const graph = [orgNode, websiteNode, pageNode(url, L.title, L.description, { about: { "@id": ORG } }), crumbs(bc), faqNode(url, faqs)];
  write(path, head({ path, title: L.title, description: L.description, graph }) + `
      ${breadcrumbHtml(bc)}
      <section class="hero"><div class="hero-copy"><span class="kicker">SURAT · GUJARAT · INDIA</span><h1>${esc(L.h1)}</h1><p class="lead">${esc(BRAND)} is an AI studio based in Surat, Gujarat. We help Surat businesses — textile and saree brands, real-estate developers, jewellers, retailers and service companies — make AI ad films, UGC video ads, AI model photoshoots and 3D property websites, in Gujarati, Hindi and English.</p><div class="btns"><a class="btn btn-accent" href="${wa("AI video for my Surat business")}" rel="noopener">WhatsApp us ↗</a><a class="btn btn-line" href="/services/">All services</a></div></div>
        <figure class="hero-img"><img src="/images/property-aerial.webp" alt="Aerial view of a plotted township beside a highway — the kind of project PinYourSite turns into 3D" width="1600" height="900" fetchpriority="high" /></figure></section>
      <section class="sec"><h2>What Surat businesses ask us for</h2><div class="related">${["ai-fashion-models-try-on", "pinyoursite-3d-real-estate", "ai-ad-films", "ai-ugc-ads", "ai-avatar-videos", "websites-ai-automation"].map(svc).map((r) => relCard(r)).join("")}</div></section>
      <section class="sec two"><div><h2>Made in Surat, for Surat — and beyond</h2><p>We understand the city’s businesses: textile houses that launch new collections every season, developers selling plots and towers across Sarthana, Vesu, Pal and the city’s edges, and families who buy after talking it through in Gujarati. Our films and property experiences are built for that buyer.</p></div><div><h2>Live from Surat</h2><p>Our PinYourSite explorer for <a href="/case-studies/vraj-platinum/">Vraj Platinum by Vraj Group</a> maps six G+14 towers and 336 homes on the 100 ft Sarthana–Gadhpur Road — in English, Gujarati and Hindi.</p></div></section>
      ${faqHtml(faqs)}
      ${ctaHtml("AI video for my Surat business")}
` + footer());
  pages.push({ path, priority: "0.8" });
}

/* ---------- Privacy ---------- */
{
  const path = "/privacy/";
  const title = "Privacy & Project Terms | Kapadiya Tech Labs";
  const description = "How Kapadiya Tech Labs handles your information, project terms, and our rules for AI avatars, likeness permission and AI presenters.";
  const bc = [["Home", "/"], ["Privacy & project terms", path]];
  write(path, head({ path, title, description, graph: [orgNode, websiteNode, pageNode(`${SITE}${path}`, title, description), crumbs(bc)] }) + `
      ${breadcrumbHtml(bc)}
      <section class="sec prose"><span class="kicker">CLEAR FROM THE START</span><h1>Privacy &amp; project terms</h1><p class="note">Last updated ${C.UPDATED}</p>
        <h2>Your information</h2><p>This website does not store form submissions, collect payments or use analytics cookies. The contact form prepares a WhatsApp message for you to review and send. WhatsApp and our hosting provider process information under their own policies; hosting may keep technical access logs.</p>
        <h2>When you contact us</h2><p>Information you send by WhatsApp or email is used only to discuss your enquiry and deliver agreed work. Questions: <a href="mailto:${C.EMAIL}">${C.EMAIL}</a>.</p>
        <h2>Projects</h2><p>Scope, timeline, cost, revisions and payment terms are agreed in writing before work begins. Results, reach and sales are not guaranteed.</p>
        <h2>Creative permissions</h2><p>Avatar and human-likeness work needs the depicted person’s permission. Supply only assets you have the rights to use. AI presenters are not real customer endorsements, and product claims need your approval.</p>
      </section>
` + footer());
  pages.push({ path, priority: "0.3" });
}

/* ---------- Homepage structured data (injected between seo:ld markers) ---------- */
{
  const file = join(ROOT, "index.html");
  let html = readFileSync(file, "utf8");
  const strip = (t) => t.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  const homeFaqs = [...html.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)].map((m) => [strip(m[1]), strip(m[2])]);
  const url = `${SITE}/`;
  const graph = [orgNode, websiteNode, personNode,
    pageNode(url, "Kapadiya Tech Labs — AI Ad Films, UGC Ads & 3D Real-Estate Websites", orgNode.description, { primaryImageOfPage: `${SITE}/og-image.jpg` }),
    faqNode(url, homeFaqs),
    { "@type": "ItemList", "@id": `${url}#services`, name: "Services", itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/services/${s.slug}/`, name: s.name })) },
    ...services.map((s) => ({ "@type": "Service", "@id": `${SITE}/services/${s.slug}/#service`, name: s.name, serviceType: s.serviceType, provider: { "@id": ORG }, url: `${SITE}/services/${s.slug}/`, areaServed: "Worldwide" })),
  ];
  const ld = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;
  html = html.replace(/<!-- seo:ld[^>]*-->[\s\S]*?<!-- \/seo:ld -->/, `<!-- seo:ld (generated by seo/build-pages.mjs) -->${ld}<!-- /seo:ld -->`);
  writeFileSync(file, html);
  console.log(`Homepage JSON-LD updated (${homeFaqs.length} FAQs)`);
}

/* ---------- sitemap.xml (with image + video extensions) ---------- */
const all = [{ path: "/", priority: "1.0", images: ["/og-image.jpg", "/work/vraj-night.webp", "/images/smit-kapadiya.webp"], videos: films }, ...pages, { path: "/apartments/", priority: "0.5", images: ["/apartments/elevation.webp"] }];
const vxml = (f) => `<video:video><video:thumbnail_loc>${SITE}/media/${f.id}.webp</video:thumbnail_loc><video:title>${esc(f.title)}</video:title><video:description>${esc(f.summary)}</video:description><video:content_loc>${SITE}/media/${f.id}.mp4</video:content_loc><video:duration>${Math.round(f.duration)}</video:duration><video:publication_date>${f.uploaded}T10:00:00+05:30</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video>`;
writeFileSync(join(ROOT, "public/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${all.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${C.UPDATED}</lastmod><priority>${p.priority}</priority>${(p.images || []).map((i) => `<image:image><image:loc>${SITE}${i}</image:loc></image:image>`).join("")}${p.path.startsWith("/films/") && p.path !== "/films/" ? (p.videos || []).map(vxml).join("") : ""}</url>`).join("\n")}
</urlset>
`);

/* ---------- robots.txt ---------- */
writeFileSync(join(ROOT, "public/robots.txt"), `# kapadiya.tech — everyone welcome, including AI search and answer engines.
User-agent: *
Allow: /

# AI search / answer engines (explicitly allowed so Kapadiya Tech Labs can be cited)
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: GPTBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /
User-agent: Bingbot
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

/* ---------- llms.txt (cheap, harmless; Google says it ignores it) ---------- */
writeFileSync(join(ROOT, "public/llms.txt"), `# ${BRAND}

> Independent AI studio in Surat, Gujarat, India (founded January 2026 by ${C.FOUNDER}). Makes AI ad films, UGC-style AI video ads, AI avatar videos, AI fashion model photoshoots and virtual try-on, AI music videos and short films, PinYourSite interactive 3D real-estate experiences (plot maps and apartment explorers), and websites with WhatsApp and AI automation. Works with clients in India and worldwide. No public price list: every project is quoted after a short call.

Contact: WhatsApp/phone ${C.PHONE_DISPLAY} · ${C.EMAIL} · ${SITE}/#talk

## Services
${services.map((s) => `- [${s.name}](${SITE}/services/${s.slug}/): ${s.description}`).join("\n")}

## Proof
- [Vraj Platinum case study](${SITE}/case-studies/vraj-platinum/): PinYourSite explorer for Vraj Group — six G+14 towers, 336 homes, 3 languages, Sarthana, Surat.
- [Films](${SITE}/films/): ten AI films and ads made by the studio.

## About
- [Smit Kapadiya, founder](${SITE}/about/)
- [AI video production in Surat](${SITE}/ai-video-production-surat/)
- [Privacy & project terms](${SITE}/privacy/)
`);

console.log(`Wrote ${pages.length} pages + sitemap.xml (${all.length} URLs), robots.txt, llms.txt`);
