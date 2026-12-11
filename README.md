# Popbery — v29 home page (local build)

Popbery is a **marketing agency** website. This folder is the v29 local build — and v29 is the **complete home page**, not an intro and not only a first frame. `index.html` IS the home page: the visitor opens the site and lands **directly** on the Flying Papers-style first frame (giant yellow headline, lips mascot in the middle, FP hero text verbatim by the client's explicit instruction), and the full home page scrolls below it on the same page — Marquee → Red walking-characters section → About → Services → Work → Process → Brand colours → Play → Why → bigword → Contact with form → FAQ → Footer. There is no separate intro/loading page, no splash screen, no redirect, no second page.

**Status: demo, not live.** Nothing here has been pushed to GitHub or deployed. The live site is deployed by Kirti himself from his own repo; do not deploy this folder without his go-ahead after he has seen it live and approved it. "Verified" means Kirti checked it live on his phone — that has not happened yet. An independent verifier re-checks this build; headless measurements below are self-measured, not verification.

## What changed in v29 (from v28)

- **Intro DELETED.** The 6-second staged show (black → white → pink → lavender), the Skip button, the Replay button, Escape-skip and re-scroll replay are all gone. `js/intro.js` is deleted, and every reference to it is removed from the HTML, CSS and JS. First paint is the settled hero.
- **First frame exactly like Flying Papers.** Hero stage is FP's Dusk Violet `#8584bd`; headline is FP's Hi-Vis Yellow `#f4ed36`; white top bar with thick black border and the Popbery wordmark at top, like FP's wordmark. Giant heavy headline — Barlow Condensed 900, leading 0.82, tracking 0.02em desktop.
- **Hero text — Kirti's decision 11 Dec 2026 18:02 IST: "I'm Poppy!"** — FP's "I'm fly!" adapted to Popbery's mascot Poppy. Subline **"Let me show you where we can go"** and options title **"Let's explore your options"** stay FP's verbatim first-frame text, by the client's explicit instruction (relayed by Kirti 11 Dec 2026 — see BUILD-NOTES.md §2, flagged prominently).
- **Middle mascot:** the ONE lips mascot, centred, peeking through/overlapping the headline letters (disc overlap 81 px desktop / 39 px mobile, measured). The original cartoon mascot stays visible below (About card + walking lanes) as in v28 — the first frame has ONE mascot in the middle.
- **First-frame entrance (animations first, per the build order):** FP's masked translate-up + slight rotate headline rise, mascot pop/scale in through the headline, subline/options/second line rising just behind — the whole first frame settles in ~1.3 s and never replays. The mascot's 1.0 s step bob now runs in CSS (same values the deleted GSAP bob used); hero travel ±22 px desktop / ±15 px mobile kept.
- **Options chips now LINK:** each of the four service-area chips (Branding / Social Media / Campaigns / Content, with the small square lips-mark) is an anchor to Services (`#services`).
- **Scroll background is violet → pink** (was lavender → pink), matching the new stage colour.
- **Everything below the hero is unchanged in structure and order** — same sections, same content as v28, no 4 new mascots invented, no berry/candy wording, no visible "Placeholder"/"DEMO"/"TBC" labels.

## Unslop pass (11 Dec 2026, ~18:00 IST) — de-slop v29, keep the product

Kirti's instruction: "professional website maker ki tarah work, free UI library ka use karo, and also unslop wali GitHub skill etc bhi use karo, to look not vibe coded." The `unslop` skill by Damir Sokolovsky (CC BY 4.0 — credit kept in copies/adaptations) was run on v29: audit against its signs list, a 5-line direction, then its 9 passes in order. Direction: **Product** — a marketing agency for small brands (branding, social, campaigns, content) that wants its work noticed. **Character** — loud, flat, direct: a poster, not a dashboard. **World** — a print shop / poster wall: ink outlines, flat paint, paper, one hot-pink mascot waving from the poster. **Moments** — (1) the hero (violet poster, hi-vis yellow "I'm Poppy!", lips mascot peeking through the letters); (2) the red walking strip. **Signature** — the lips mark, and the hard ink outline + offset shadow. Full audit + per-pass log: BUILD-NOTES.md §10.

What changed: **icons** — all 44 text-glyph icons (`→` ×34, `↓` ×2, `↑` ×1, `♪`, `↻`, `✦` on "Pop burst", `+` ×4) replaced with inline Lucide SVG paths (18 px, 1.5 stroke, `currentColor`, shared `.ico` class); `✦` kept only as the typographic separator motif (eyebrow, marquee, "SMILE ✦" sticker). **Motion** — looping motion with no reason removed: ring/orbit spins (including the JS ring driver), pulsing disc, note bounce, eyebrow wiggle, hint bounce, drifting/floating/wiggling decos and stickers, preview float, wave-bob on three mascots, spin wobbles on three deco flyers, mouse parallax, pointer trail; the ambient particle layer (particle "P", orbit, debris) deleted entirely — tap bursts stay. **Hover** — all hover translate/rotate/scale removed (hover is colour/surface only now); `:active` press scales stay. **Easing** — one curve (`cubic-bezier(.22,1,.36,1)`), `--ease-spring` deleted; reveal stagger 70 ms → 50 ms. **Spacing** — normalised to the 4 px scale; all card paddings equalised to 24 px, all card grids share one 20 px gap. **Type** — labels sentence case with normal tracking (nav, kickers, eyebrows, hint, buttons, form labels, tags); Archivo UI text 700/800 → 500/600; display headings keep uppercase 800/900. **Copy** — "POP! GOES THE BRAND" → "POP GOES THE BRAND", stickers "Hi!"/"POP!" → "Hi"/"Pop", "impossible to miss" ×3 and "hard to scroll past" → plain wording. **Details** — "Pops so far 0" and the "TURBO" badge restyled from pills to quiet mono text. Kept deliberately (documented in §10): the hard ink shadows and flat section colours (the poster's print language, not slop), the 4 flying deco (the product's signature motion), the mascot life + walk + marquee + entrances + scroll-zoom, the FP-verbatim hero text (client instruction). Deferred as follow-up: varying the equal 3–4-column card grids (one main + compact) — a layout restructure inside the 10-hour window.

**Libraries (all free, no paid assets):** GSAP 3.12.5 + ScrollTrigger (vendored, free — gsap.com); Lucide icons (ISC licence, paths inlined, no CDN, no external request); the unslop skill itself (CC BY 4.0, Damir Sokolovsky). No paid fonts/assets.

**Re-verification after the pass** (headless Chrome, CDP — same harnesses as v29, plus a new tap test `/tmp/v29-taps.mjs`): 0 console errors and 0 failed requests at 1440/390/360; first paint violet in every painted sample; headline rise 235 px → 0 desktop; disc overlap 81/39/41 px; bob range 15.1/11.3/10.8 px; hero travel ±22/±15 px; scroll-zoom 1 → 3.0/2.6 → 1.0 reversible; walk lanes unchanged; picker 4/4; 0 placeholders; no overflow. Whole-page walk: 0 stuck reveals, 0 incomplete images, 12 sections. Tap test: mascot tap → pops 0→1→2→3 with a lit canvas burst; all play buttons fire; turbo toggles with the badge as quiet text; rings static (transforms unchanged over 2 s); all eleven removed animations read `none`; 44 Lucide SVGs measured at their intended sizes. Full numbers: BUILD-NOTES.md §10.4. The pass changed no measured motion or layout value beyond ±2 px spacing normalisation.

## What is in this build

- `index.html` — the home page (multi-file site: HTML + CSS + JS + assets).
- `css/styles.css` — all styles, including the v29 first-frame entrance and the FP violet stage.
- `js/main.js` — scroll-zoom, brand-colour picker, playground, tap bursts (the ambient particle layer — particle "P", orbit, debris, pointer trail, mouse parallax — was deleted in the unslop pass, 11 Dec 2026; only tap bursts remain, on the foreground canvas), audio, contact-form handler, scrollspy, reveals, hero bob/travel (CSS) + walk pause-off-screen. No `js/intro.js` any more.
- `js/vendor/gsap.min.js` — GSAP 3.12.5, used by the scroll-zoom. `ScrollTrigger.min.js` drives the scroll-zoom (headline scales 3x desktop / 2.6x mobile and crops past the viewport edge, mascot slides down/out, reversible both ways; a hand-rolled rAF loop is kept as fallback only if ScrollTrigger fails to load).
- `assets/mascots/` — every mascot asset supplied, versioned, none dropped: the lips mascot (hero, About, brand-colour preview, Play strip, footer) and the original 6 Dec cartoon mascot (About, red walking strip).
- `assets/logos/` — the two logo assets (lips mark, wordmark) plus the square-cropped lips mark (favicon). Which logo is for the starting theme vs the dark theme is still to be confirmed by Kirti.
- `assets/fonts/` — Barlow Condensed 800 + 900 (display face, static instances) and Archivo variable wght 100–900 (body). The old Anton 400-only file stays on disk unused.

## Sections (in order — the whole home page)

Hero (`#top`) → Marquee → Red (`#red`, FP-style red moment with the walking characters) → About (`#about`) → Services (`#services`) → Work (`#work`) → Process (`#process`) → Brand colours (`#brand-colours`) → Play (`#play`) → Why (`#why`) → Bigword "LET'S MAKE IT POP" (`#bigword`) → Contact (`#contact`) → FAQ (`#faq`) → Footer.

- **Hero:** violet stage, "I'm Poppy!" in `#f4ed36`, mascot peeking through the letters, subline + options + "POP GOES THE BRAND" below. No intro, no Skip, no Replay. Mascot bobs (1.0 s step) and travels ±22 px / ±15 px across its stage.
- **Red (FP-style red moment + THE WALKING STRIP):** "BIG. BOLD. POP." with **two lanes of walking characters, auto-running, no click**: lane 1 (Poppy, the Original, the wordmark) travels left → right; lane 2 (Poppy + the Original, smaller / further back) walks back right → left, flipped to face travel direction. Step-synced bob + pulsing ground shadow + rock. Measured travel in v29: lane 1 ≈ +350 px / 2.5 s desktop, +134 px / 2.5 s mobile; lane 2 ≈ −306 px / 2.5 s desktop, −121 px / 2.5 s mobile (loop-wrap jumps read as large opposite-direction deltas — see BUILD-NOTES.md). **Honest label: travel + bob is a walk illusion for flat art, not a leg-stride cycle** — a true stride needs layered mascot art.
- **Services:** Branding, Social Media, Campaigns, Content — one honest generic line each, a "What you get" list, a real Popbery visual per card (wordmark / lips mascot / lips mark / original cartoon) and a working "Start a project →" link to Contact. One honest line in the lede only: "Full details coming after the client meeting."
- **Work:** four concept cards with **real Popbery visuals** (lips mascot, original cartoon, wordmark, square lips mark), concept titles and a small "Concept" tag. No fake client names, no fake results. Real projects appear here once the client confirms them.
- **Process:** Meet / Plan / Make / Launch, one extra generic line per step, plus a "Start a project →" row. No invented timelines, prices, or methodology names.
- **Brand colours:** Hot Pink, Lemon Yellow, Grape Purple, Mint Green — the picker works exactly (names + descriptions swap + `aria-pressed`). Preview descriptions say what the colour is ("Hot pink — the Popbery pink.").
- **Contact:** "Work with Popbery", "Start a project" CTA, four contact cards (WhatsApp / Instagram / Email / Website — channel names only, no invented details), plus a **front-end-only form** (Name, Email, "What do you need?" select, Message, Send). Submitting shows "Thanks — this form goes live once the agency confirms its email. Nothing was sent." No endpoint exists, nothing is sent anywhere, and no delivery is claimed. Lede: "Contact details are being confirmed after the client meeting — use the form below for now."
- **FAQ:** agency questions only, finished honest answers (e.g. "Use the form in the Start a project section."), no invented contact details.

## Favicon — square-cropped lips mark

The wide `logo-lips-mark.png` (3508×918) is a hot-pink lips mark, but the lips occupy only 17.8% of the canvas width, so at 16×16 it rendered as a ~3 px sliver (13 pink pixels of 256). `assets/logos/logo-lips-mark-square.png`: the lips region cropped to a 701 px square (lips 626 px + ~12% padding), resized to 1024×1024 RGBA with transparency preserved (pink = 31% of frame). At 16×16 it measures **81 pink pixels of 256** and is recognisable as a hot-pink lips shape. Favicon + apple-touch-icon point at the square file; the wide file stays for in-page use.

## No visible placeholder labels

Rendered-page DOM walk, visibility-checked, headless, 1440 + 390 + 360: **0 visible "placeholder"/"DEMO", 0 visible "TBC"/"to be confirmed"**. The words appear only in code comments and this README. (The form's "Nothing was sent" is a functional confirmation, kept.)

## Palette, type, hero

- **Hero stage FP violet `#8584bd`** (light and dark mode); scroll sweep violet → pink `#FF0A6B`. **Headline FP yellow `#f4ed36`**; the rest of the site keeps Popbery yellow `#FFD91A`.
- **One brand pink `#FF0A6B`** (sampled from the wordmarks' lips). `--pink-deep #D9005B` is kept ONLY as the contrast shade where white text sits on pink (5.5:1; white on `#FF0A6B` is 3.9:1). The red band `#E5232E` is FP's red section, distinct from brand pink.
- **Ring text is yellow `#FFD91A`** with a 6 px ink stroke, so it reads on the violet stage and the pink mid-scroll alike. The ring text and the dashed orbit are **static** — their rotation was removed in the unslop pass (11 Dec 2026, looping motion with no reason).
- **Headline:** Barlow 900 (kept — no silent swap to Archivo Black; that is Kirti's call), leading 0.82, tracking 0.02em desktop (0 on mobile). Measured widths: 554 px at 198 px font (1440×900), 285 px at 108 px (390), 263 px at 100 px (360).
- **Mono micro-copy voice:** system mono stack (`--mono`, no new font asset) for eyebrows/labels at ~12 px; hero subline 48 px max so the headline dominates.
- **Thinner hero:** deco 9 → 4 (cherries, 2 paper planes, pink star); pop counter lives in the Play strip only.
- **Character + action per section:** every service card has a visual + "Start a project →"; all 4 work cards have the same; About / Process / Why / Bigword each end with a lips-mark + "Start a project →" row; hero chips link to Services.
- **Scrollspy:** one observer over all sections in document order; nav-less sections (Red, Brand colours, Play) clear the active link.

## Architecture — why this ships as static HTML/CSS/GSAP

Kirti explicitly authorised advanced frameworks and complex architecture for v29 ("koi aur frame advanced wala bhi use kar sakte ho … all I want is work done"). The build was evaluated against that authorisation and **ships as the proven static stack on purpose** — the constraint that governs the choice is the 10-hour deadline (changed 11 Dec 17:37 IST — see Deploy steps) and the deploy path (GitHub web upload + Kirti's Vercel redeploy must work with no build step):

- **Lottie walk:** evaluated — a true leg-stride walk cycle is impossible from the flat PNGs (limbs baked in); a Lottie wrapping the same PNG would only re-implement the travel + bob the CSS already does. No gain until layered mascot art exists.
- **Three.js / WebGL:** evaluated — FP uses 3D for product models; Popbery has no product to model. It would add load weight and mobile risk for no visible gain.
- **Vite / React / Next:** evaluated — migrating 673 lines of HTML + ~2,300 lines of CSS + ~1,300 lines of JS into components plus a build step, then re-verifying every animation and the deploy path, inside a 1–2 day pass, risks the deadline for zero user-visible gain: the FP replication already works in the static build.
- **Advanced GSAP timelines:** evaluated — the first-frame entrance is CSS on purpose (paint-safe, no JS dependency for the first paint); moving it to GSAP would add a dependency to the most timing-sensitive moment on the page.

So v29 ships the working static version first, exactly as the authorisation's own constraint prescribes. Advanced upgrades are documented as follow-ups in BUILD-NOTES.md §7 — a Lottie walk once layered art arrives, and an optional Vite build if the site ever grows past one page. Neither blocks this delivery.

## Run it locally

```bash
cd build-v29
python3 -m http.server 8000
# open http://localhost:8000/
```

No build step, no external requests: fonts, GSAP and all images are self-hosted. (Serve over HTTP rather than `file://` — font loading and relative paths are only reliable over HTTP.)

## Deploy steps (for Kirti — do not run unasked)

1. Review the local build in a browser (desktop 1440 px + mobile 390 px): the first frame must be the hero directly (no intro), then scroll the whole home page top to bottom — walking strip, Services lists, Work concept cards, colour picker, Play strip, and submitting the contact form (confirmation must appear, nothing sent).
2. When approved, push to the GitHub repo (`kirtivardhansingh29/popbery`) — v29 must be its own commit, not mixed into other work. The folder is plain static files: upload as-is, no build command.
3. Deploy on Vercel from that commit (Kirti does the Vercel import himself). **Deadline changed 11 Dec 17:37 IST: NOT 20 Dec — 10 hours (~03:30 IST Sat 12 Dec), because Kirti is going to a wedding and will be unavailable after that. The push/deploy may wait for his return from the wedding.**
4. Re-check the live link on his phone — that live check is what counts as verified.

## Known limits

- The walk is **travel + step-synced bob, not a leg-stride cycle** (flat PNGs, limbs baked in). A true stride needs layered mascot art (legs/body as separate layers, or Lottie). No leg articulation is claimed anywhere.
- Barlow Condensed ships as **static 800/900 instances, not a variable font** — no variable stretch. ObviouslyVariable (FP's display face) is proprietary and cannot ship.
- The scroll-zoom runs on the vendored ScrollTrigger (a hand-rolled rAF loop is kept as fallback only if ScrollTrigger fails to load). The FP-style headline crop on scroll is implemented and measured live in v29 (headline 3x desktop / 2.6x mobile, crops past the viewport edge, mascot slides down/out, reversible both ways).
- Reduced-motion and no-JS users get the settled hero with no entrance animation (by design); the walk restores a static row. The contact form needs JS for its confirmation message; without JS, submit navigates to `#` and sends nothing.
- The hero copy is FP's verbatim text **by the client's explicit instruction** — it is not Popbery's own wording. The headline is Kirti's decided Popbery version: **"I'm Poppy!"** (FP's "I'm fly!" adapted to the mascot Poppy, 11 Dec 2026 18:02 IST). FP palette on the hero is likewise the client's first-frame direction; the rest of the site keeps Popbery's palette.
- Live-phone verification is still outstanding — headless checks prove timeline values and layout, not paint or feel. This build was measured live in a headless browser (first-frame entrance timings, walk X-travel, peek overlap, scroll-zoom, colour-picker clicks, form submit, whole-page walk, no console errors, no overflow, all images loaded); a separate verifier checks it, and Kirti's live phone check is still what counts as verified.

## Still TBC — needs the client meeting

Services details and final scope, real Work projects, Process timings/details, brand-colour finalisation, all contact details (WhatsApp/Instagram/Email/website), the agency's email that would make the contact form live, layered mascot art for a real walk, left-align scope, real agency info for post-intro sections — and the **4-mascot-types content below the first frame**, which the client said he will tell later (do NOT invent 4 new mascots in the meantime).
