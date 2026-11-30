# Kapadiya & Sons — Motion Edition

Two Vite projects share this repository:

- `/`: Kapadiya.tech, the studio website.
- `/pinyoursite`: PinYourSite by Kapadiya & Sons, the independent interactive property demonstration.

## Run and build

```sh
npm ci
npm run dev -- --port 4175
npm run build
node scripts/verify-content.mjs
node scripts/verify-geometry.mjs

cd pinyoursite
npm ci
npm run dev -- --port 4176
npm run build
```

## Content and design

`offers.js` is the source of truth for all eight packages, prices, booking links and structured offers. Diamond’s Cut is enquiry-only because no demo price was supplied. `services.js` preserves the original ten capabilities; `green.js` adds PinYourSite, music videos and short films.

The homepage uses original service imagery, a hand-built SVG contour drawing, and the user-supplied Motion Next system adapted to this layout. GSAP drives line drawing, masked text and image reveals, property routes, the film viewfinder, pricing and the final contact scene. Lenis smooths wheel input without replacing native touch scrolling. Mobile uses shorter scenes without the desktop manifesto pin. Pause motion and OS reduced-motion settings restore the static page.

The three supplied videos are full-length 720p H.264/AAC exports with fast-start metadata and poster images. They total about 45 MB. Video is loaded on demand, has native controls and plays inline. It pauses offscreen and when the tab is hidden. `ugc-latest.mp4` is the default selection.

PinYourSite is linked from the homepage at https://pinyoursite-kapadiya.vercel.app. The preview screenshot is `public/images/pinyoursite-demo.png`.

## Deployment

Main Vercel project: `kapadiya-sons` (root directory).
PinYourSite Vercel project: `pinyoursite-kapadiya` (directory `pinyoursite`).

Run `vercel deploy --prod --yes` from each linked project directory. Local `.vercel` account metadata is excluded from Git. No API secrets are required. The property viewer loads public satellite tiles only when GPS is opened.

Forms prepare WhatsApp messages for visitors to review and send; there is no hidden lead submission, booking system or payment collection.

## Verification

The content script checks the eight exact package prices, seven structured offers, destination links, seasonal-copy removal, media files, unique plot data, gallery and PDF assets. Geometry tests verify all 63 polygons, reference dimensions and desktop/mobile camera positioning. Browser checks cover responsive layouts, service filters/dialogs, video playback, motion pause/resume, map search/selection, gallery and satellite view. See `pinyoursite/CLONE_REPORT.md` for reconstruction scope.

A smooth 60 fps experience is a design target, not a guarantee across every device. Offscreen footage is paused, heavy satellite code is loaded on demand, and animation primarily uses transforms and opacity.

### Responsive image refinement — 1 November 2026

Image frames now constrain their contents independently of source dimensions. The founder portrait is capped at 320px on desktop and 250px on smaller screens, with automatic image height. Service grids use three desktop columns, two tablet columns and one phone column; a final unpaired card spans only when the current filter leaves an incomplete row. Phone descriptions are 14px and service titles are 24px.

Browser verification at 1440, 768, 390 and 360px found no horizontal page overflow or clipped heading, service-description or price text. Both service filters were checked for consistent image heights and correct final-card placement. All 14 PinYourSite gallery images loaded. Content/asset and plot geometry checks passed.

## Signal edition

The current entry uses `signal.css` and `signal-motion.js`: a live projected vector field, pinned hero transformation, horizontal portfolio sequence, seven scroll-driven portal backgrounds, masked typography, perspective property reveal and cinematic service/pricing entrances. The original motion package remains archived but is no longer imported. Motion pause and reduced-motion restore static layouts. The vector canvas stops rendering offscreen and in hidden tabs; pixel density is capped at 1.5.

## Spatial edition

The current persistent scene is in journey.js (Three.js). Eleven instanced mechanical layers rotate, separate and regroup along measured document chapters, with pointer parallax and a camera path. GSAP controls foreground transitions and the horizontal portfolio. Native touch scrolling is retained. Pixel ratio is capped at 1.5; pause, reduced-motion and hidden-tab handling stop continuous rendering. The old canvas is a static fallback if WebGL is unavailable.

Portfolio and service images now use contain sizing to preserve the full artwork. Service slides occupy the complete reel width, with adjacent text on desktop and stacked text on phones. The earlier grid and overlay descriptions above are historical. Both sites retain their existing content and offers.
The spatial assembly also has a slow idle flow, staggered layer breathing and continuous scroll-weighted helix/petal morphs. Three.js is isolated in its own vendor chunk to prevent a minified identifier collision; generated JavaScript is syntax-checked before deployment.
Director refinement: three procedural worlds (portal, architectural wireframe city, orbital constellation) transition in chapter order with faster pointer/scroll response. Services use a pinned vertical-scroll sequence with inert inactive cards, full artwork, and compact phone framing. Pause/reduced motion exposes a static service grid. Short windows also use the static grid. All package and service content is retained.
Exhibition refinement: homepage now orders the opening work, PinYourSite, UGC studio and pricing before the remaining services. Non-flagship prices disclose full scope in native details panels. All three WebGL models remain visible as complete satellites connected by animated Bezier conduits; smaller viewports keep their centers inside the camera frame. Mobile service scenes and flagship prices use shorter framing.

## 3D editions — November 2026

Both property demos are now real-time 3D worlds built from Blender models and rendered with Three.js. Every visible string switches between English, ગુજરાતી and हिन्दी from the header (`?lang=gu|hi` links work too; the choice is remembered per browser).

- **Plots** (`pinyoursite/`): the 63 plots from `plots.json` are extruded on a modelled estate (roads, gates, gardens, play area, compound wall). Each plot carries one of four contemporary home designs, instanced on the GPU and oriented to its road frontage. Tap a plot to fly in; the card shows area, dimensions, frontage and design, and opens the existing Surat villa tour. Day/dusk lighting, status filters and a homes on/off switch are included.
- **Apartments** (`apartments/`, served at `/apartments/index.html`): three towers stacked from instanced floor modules. Each flat's glazing has its own tint and glow, so availability can colour the facade and windows light at night. Pick a floor to lift the floors above and reveal the real plan with clickable flats. Balcony view stands at the chosen flat's height looking the way its inventory record faces. The furnished B-102 glTF tour is unchanged.

Rebuild the models with Blender 5.3:

```sh
blender --background --factory-startup --python scripts/build-plots-world.py
blender --background --factory-startup --python scripts/build-apartments-world.py
```

These write `pinyoursite/public/world/` and `public/apartments/world/`. Rendering is on demand (no frames while idle), pixel ratio adapts during slow motion, and phones get a portrait-specific camera framing.

## Christmas edition + Screening Room — 30 November 2026

- **Christmas edition** (`christmas.css`, `christmas.js`): gold-and-cranberry palette (the accent is now a single `--lime` variable), fairy-light garland under the header, hanging vector baubles, snowfall, seasonal ticker, a star inside the 3D portal and drifting snow in `journey.js`. It is active 20 November – 6 January and switches itself off afterwards. Preview with `?season=christmas` or `?season=off`.
- **Screening Room** (`screening.css`, `screening.js`): all six films in a mixed-aspect bento grid (21:9, 16:9, 9:16) with filters, silent preview loops (`*-loop.mp4`, under 1 MB each) that only play on screen, and a theatre player with sound, arrows and keyboard navigation. Replaces the single UGC player.
- **PinYourSite showcase** (`showcase.css`, `showcase.js`): an isometric SVG township drawn at runtime (plots by availability, map pins, lit tower, selectable plots with a live card) and vector cards for floors, languages, balcony view and enquiries.
- New films: `pys-faayda` (1680×720), `pys-shown` and `pys-paper` (1280×720), H.264/AAC fast-start, about 22 MB together.

## Next-gen edition — 30 November 2026

The homepage now loads only `site.js` (+ `site.css`, `screening.*`, `showcase.*`, `christmas.*`). The older homepage stylesheets and scripts (`green.*`, `next.*`, `signal*`, `journey.js`, `offers*`) are no longer imported by the homepage and remain for reference.

- **No prices anywhere.** Six plain-language "What do you need?" cards; every one ends in a conversation. `data-talk` links preselect the need in the contact form, which opens a prefilled WhatsApp message. `scripts/verify-content.mjs` fails the build check if a price appears.
- **Premiere** — three new PinYourSite films (documentary, drama, heist) on a pinned, genre-tinted film stage; tabs and swipe on smaller screens.
- **Client work** — Vraj Platinum (https://vraj-platinum.vercel.app/) case study with device mockups and project renders.
- **Story** — scroll-driven "idea wrapped like a gift" in four steps.
- **Screening Room** — nine films; theatre player opens from anywhere with `data-open-film`.
- **Christmas** — gold palette, garland, baubles that jingle on touch, snow that drifts away from the cursor; switches off after 6 January.
