// Tell Bing (and every IndexNow engine — Bing powers ChatGPT search) that pages changed.
// Run AFTER a production deploy:   node seo/indexnow.mjs
import { readFileSync } from "node:fs";
const KEY = "96eeccb067d8ff9c80f9df1e1e734bdb";
const host = "www.kapadiya.tech";
const urls = [...readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: KEY, keyLocation: `https://${host}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} — submitted ${urls.length} URLs`);
