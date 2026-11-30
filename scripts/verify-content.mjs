// Content checks for the next-gen homepage. Run after `npm run build`.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const html = fs.readFileSync("dist/index.html", "utf8");

// No prices anywhere on the homepage or in its scripts: every service routes to a conversation.
const homeAssets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => "dist" + m[1]);
const scriptText = homeAssets.map((f) => fs.readFileSync(f, "utf8")).join("\n");
for (const [name, text] of [["index.html", html], ["homepage bundles", scriptText]]) {
  assert.ok(!/₹|\bINR\b|Rs\.\s?\d|"price"\s*:/.test(text), "Price found in " + name);
}
assert.ok(!/__[A-Z_]+__/.test(html), "Unreplaced placeholder in index.html");
assert.ok(!/Diwali/.test(html));

// Every service card offers a conversation, and the contact form covers each need.
assert.equal((html.match(/class="need-card"/g) || []).length, 6);
assert.ok((html.match(/data-talk="/g) || []).length >= 8);
assert.ok(html.includes("https://wa.me/917575807403"));
assert.ok(html.includes('id="brief-form"'));

// Films: 3 premieres + 6 library films, each with full film, poster and preview loop.
const films = ["prem-wild", "prem-drama", "prem-heist", "pys-faayda", "pys-shown", "pys-paper", "ugc-latest", "ugc-captioned", "ugc-story"];
for (const id of films) {
  assert.ok(html.includes(`data-film="${id}"`), "Missing tile " + id);
  assert.ok(fs.statSync(`public/media/${id}.mp4`).size < 30 * 1024 * 1024, id + " too large");
  assert.ok(fs.statSync(`public/media/${id}.webp`).size > 1000);
  assert.ok(fs.statSync(`public/media/${id}-loop.mp4`).size < 1024 * 1024);
}
for (const f of ["hero-montage", "hero-montage-portrait"]) assert.ok(fs.statSync(`public/media/${f}.mp4`).size < 3 * 1024 * 1024);
assert.ok(html.includes("og-image.jpg") && fs.existsSync("public/og-image.jpg"));
for (const f of ["explore", "homes", "balcony", "more"]) assert.ok(fs.existsSync(`public/work/vraj-app-${f}.webp`));

assert.ok(html.includes('data-open-film="spot-chase"') && fs.statSync("public/media/spot-chase.mp4").size < 10 * 1024 * 1024 && fs.existsSync("public/media/spot-chase-loop.mp4"));

// Client work and live demos are linked.
assert.ok(html.includes("https://vraj-platinum.vercel.app/"));
assert.ok(html.includes("https://pinyoursite-kapadiya.vercel.app"));

// Every local asset referenced by the page exists in the build.
for (const m of html.matchAll(/(?:src|poster|href|data-src|data-src-portrait|data-poster-portrait)="(\/[^"#?]+)(?:[?#][^"]*)?"/g)) {
  assert.ok(fs.existsSync(path.join("dist", m[1])), "Missing asset: " + m[1]);
}

// PinYourSite plot data and gallery (unchanged sub-project).
const plots = JSON.parse(fs.readFileSync("pinyoursite/plots.json"));
assert.equal(plots.length, 63);
assert.equal(new Set(plots.map((p) => p.id)).size, 63);

console.log("PASS: no prices; 6 needs routed to contact; 9 films with posters and previews; hero montage; client work + demos linked; all assets present; 63 plots.");
