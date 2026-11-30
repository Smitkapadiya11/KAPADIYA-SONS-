# SEO / GEO / AEO layer for kapadiya.tech

- `content.mjs` — all copy for service pages, films, case study, about and the Surat page. **Edit here.**
- `build-pages.mjs` — generates the pages (`/services/…`, `/films/…`, `/case-studies/…`, `/about/`, `/ai-video-production-surat/`, `/privacy/`), `public/sitemap.xml` (with image + video entries), `public/robots.txt`, `public/llms.txt`, and the homepage JSON-LD between the `seo:ld` markers in `index.html`.
- `pages.css` — styles for the generated pages (no JavaScript needed).
- `indexnow.mjs` — after each production deploy, run `node seo/indexnow.mjs` to ping Bing/IndexNow.

Workflow: `node seo/build-pages.mjs && npm run build`, deploy, then `node seo/indexnow.mjs`.
Rules: no public prices; never name the AI tools used; AI presenters are never described as real customers.
