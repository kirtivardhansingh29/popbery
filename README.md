# Popbery — v30 first frame + red section (local build)

Popbery is a **marketing agency** website. This folder is the v30 local build — and v30 is **hero + red section ONLY**, not a full home page. `index.html` IS the site: the visitor opens it and lands **directly** on the Flying Papers-style first frame (one floating pill nav, giant all-caps yellow headline, ONE lips mascot below it, the next phrase bleeding in cropped at the viewport bottom), then scrolls into the red character section. Nothing below the red section.

**Status: preview, not live.** v30 was pushed to GitHub (HEAD 6bc8ae7); **v31 is built locally only — not yet pushed to GitHub and not deployed.** The live site is deployed by Kirti himself from his own repo; do not deploy this folder without his go-ahead after he has seen it live and approved it. "Verified" means Kirti checked it live on his phone — that has not happened yet. An independent verifier re-checks this build; headless measurements below are self-measured, not verification.

## What changed in v31 (from v30)

- **Walking logo (Deliverable 1).** Poppy now genuinely walks in her own strip right after the red section (`#walk`, flat yellow): an inline SVG with articulated legs (two legs rotating alternately ±32° around the hips), arms swinging opposite, body bob synced to the step rate (1.8 s cycle = 2 steps, ~1.1 steps/sec), travelling L→R across the strip, looping, auto-running. This is a real step cycle, not the travel+bob illusion of the red lanes.
- **Four mascot types (Deliverable 2).** One new section after the walking strip (`#types`, flat cream): four distinct FP-style cards — Poppy ("The face of Popbery"), The Original ("The first character"), The Mark ("The name, in type"), Lips Mark ("The square mark") — each with its own visual and card colour, one honest generic line each. Final page = hero + red section + walking strip + 4 mascot types; no other removed section came back.

## What changed in v30 (from v29)

- **Strip-down (Part A).** Kirti rejected v29 ("not like Flying Papers") and ordered "baaki component hata do". Removed, from HTML/CSS/JS: Marquee, About, Services, Work, Process, Brand colours, Play, Why, bigword "LET'S MAKE IT POP", Contact form, FAQ, Footer, the full-width cream top bar, every "Start a project" link, scrollspy, background music, and the hero tap bursts. The v29 full home page scope is dead. `index.html` 669 → 153 lines, `css/styles.css` 2228 → 571 lines, `js/main.js` 988 → 314 lines. Zero dead references left (grep-verified); `node --check js/main.js` passes.
- **First frame, FP-true (Part B).** Background is flat dusty blue-grey `#8c8cae` (the `#8584bd` family, dustier/greyer than v29's saturated violet — FP's own tone). **Nav is ONE floating white pill**, black border, centred: MENU | popbery wordmark, no right item (no Contact section left to link to; Popbery has no shop). **Headline is "I'M POPPY!"** — all caps, Barlow Condensed 900, flat lemon-yellow `#f4ed36`, NO shadow, NO outline, one line, centred in the top third. Measured: 297 px / 1222 px wide at 1440, 72 px / 283 px (72.6% vw) at 390, 68 px / 267 px (74.2% vw) at 360 — no clipping, no wrap. **Mascot is a plain image below the headline**, BIG (470 px wide desktop, 56vw on phones), its top just overlapping the bottom of the headline letters — the visible lips/hand overlap the letters by ~8 px at all three viewports (the cutout PNG carries 22.7% transparent padding above the lips, so the margins are measured from that). No stage disc, no ring text, no badge, no button, no peek overlap. The 'o' in POPPY stays a letter. **Bleed line:** "Let me show you where we can go" (FP verbatim, client instruction), large yellow, bottom-left, cropped by the viewport edge (~54 px visible at 1440, ~49 px on phones).
- **First paint is the composed frame, static.** v29's masked headline rise is deleted — the brief requires the frame fully composed at load, with motion scroll-driven, not a timed entrance. No intro, no Skip, no Replay. The mascot keeps its gentle bob/wave life (same v29 keyframes); the scroll-zoom, bg sweep and walking lanes are unchanged in kind.
- **Red section kept as-is** for the next agent (scroll scene-change + service pills are theirs). "BIG. BOLD. POP." + 2 walking lanes, verified still travelling after the strip-down.

## What is in this build

- `index.html` — hero + red section only (153 lines).
- `css/styles.css` — all styles (571 lines), including the pill nav, the FP first frame, and the red section.
- `js/main.js` — scroll-zoom (ScrollTrigger + legacy rAF fallback), red-section reveals, pill-nav menu, off-screen animation pausing (314 lines). No picker, no play strip, no form, no audio, no scrollspy, no tap bursts any more.
- `js/vendor/gsap.min.js` — GSAP 3.12.5, used by the scroll-zoom. `ScrollTrigger.min.js` drives the scroll-zoom (headline scales 3x desktop / 2.6x mobile and crops past the viewport edge, mascot slides down/out, reversible both ways; a hand-rolled rAF loop is kept as fallback only if ScrollTrigger fails to load).
- `assets/mascots/` — the lips mascot (hero + red lanes) and the original cartoon mascot (red lanes).
- `assets/logos/` — the wordmark (pill nav + red lane) and the lips mark (favicon only — see Known limits).
- `assets/fonts/` — Barlow Condensed 800 + 900 (display face, static instances) and Archivo variable wght 100–900 (body). The old Anton 400-only file stays on disk unused.

## The two blocks

- **Hero (`#top`):** dusty `#8c8cae` stage, "I'M POPPY!" in `#f4ed36`, lips mascot below the headline, bleed line cropped at the bottom. No intro, no Skip, no Replay. Mascot bobs (1.0 s step) and travels ±22 px / ±15 px; bob range measures ~20 px desktop / ~12 px mobile (bigger box than v29 — same keyframes, see BUILD-NOTES.md §3).
- **Red (`#red`, FP-style red moment + THE WALKING STRIP):** "BIG. BOLD. POP." with **two lanes of walking characters, auto-running, no click**: lane 1 (Poppy, the Original, the wordmark) travels left → right; lane 2 (Poppy + the Original, smaller / further back) walks back right → left. Measured travel: lane 1 ≈ +350 px / 2.5 s desktop, +133 px / 2.5 s mobile; lane 2 ≈ −306 px / 2.5 s desktop, −121 px / 2.5 s mobile (loop-wrap jumps read as large opposite-direction deltas — see BUILD-NOTES.md). **Honest label: travel + bob is a walk illusion for flat art, not a leg-stride cycle** — a true stride needs layered mascot art.

## Favicon — square-cropped lips mark

The wide `logo-lips-mark.png` (3508×918) is a hot-pink lips mark, but the lips occupy only 17.8% of the canvas width, so at 16×16 it rendered as a ~3 px sliver (13 pink pixels of 256). `assets/logos/logo-lips-mark-square.png`: the lips region cropped to a 701 px square (lips 626 px + ~12% padding), resized to 1024×1024 RGBA with transparency preserved (pink = 31% of frame). At 16×16 it measures **81 pink pixels of 256** and is recognisable as a hot-pink lips shape. Favicon + apple-touch-icon point at the square file; the wide file stays for in-page use.

## No unfinished labels

Rendered-page DOM walk, visibility-checked, headless, 1440 + 390 + 360: **0 visible unfinished-label words** — and a literal grep over all three shipped files for the banned words also returns **0** (v29's offending comments are deleted with their sections).

## Palette, type, hero

- **Hero stage dusty `#8c8cae`** (light and dark mode); scroll sweep dusty → pink `#FF0A6B`. **Headline FP yellow `#f4ed36`**; the bleed line is the same yellow.
- **One brand pink `#FF0A6B`** (sampled from the wordmarks' lips). The red band `#E5232E` is FP's red section, distinct from brand pink.
- **Headline:** Barlow Condensed 900, leading 0.82, tracking 0.02em desktop (0 on mobile). Measured widths: 1222 px at 297 px font (1440×900), 283 px at 72 px (390), 267 px at 68 px (360).
- **MENU panel:** the pill's MENU button opens a small panel with the only two destinations left on the page — Top and The characters. No links to removed sections. (If Kirti would rather have MENU as a static label, that is a one-line change — see BUILD-NOTES.md §2.2.)
- **Scrollspy:** deleted — there are no nav links left to spy for.

## Architecture — why this ships as static HTML/CSS/GSAP

Same reasoning as v29 (see its BUILD-NOTES.md §7, carried over): with the deadline at ~03:30 IST Sat 12 Dec 2026, the proven static stack ships — HTML + CSS + vendored GSAP/ScrollTrigger, no build step. The folder uploads to GitHub as-is and deploys on Vercel with no build command. Advanced upgrades (Lottie walk once layered art arrives, optional Vite build if the site ever grows past one page) are follow-ups, not blockers.

## Run it locally

```bash
cd build-v30
python3 -m http.server 8000
# open http://localhost:8000/
```

No build step, no external requests: fonts, GSAP and all images are self-hosted. (Serve over HTTP rather than `file://` — font loading and relative paths are only reliable over HTTP.)

## Deploy steps (for Kirti — do not run unasked)

1. Review the local build in a browser (desktop 1440 px + mobile 390 px): the first frame must be the hero directly (pill nav, "I'M POPPY!", mascot, bleed line cropped at the bottom), then scroll into the red section — walking strip, zoom, bg sweep.
2. When approved, push to the GitHub repo (`kirtivardhansingh29/popbery`) — v30 must be its own commit, not mixed into other work. The folder is plain static files: upload as-is, no build command.
3. Deploy on Vercel from that commit (Kirti does the Vercel import himself). **Deadline: ~03:30 IST Sat 12 Dec** — he is going to a wedding after that and will be unavailable. The push/deploy may wait for his return from the wedding.
4. Re-check the live link on his phone — that live check is what counts as verified.

## Known limits

- The walk is **travel + step-synced bob, not a leg-stride cycle** (flat PNGs, limbs baked in). A true stride needs layered mascot art (legs/body as separate layers, or Lottie). No leg articulation is claimed anywhere.
- Barlow Condensed ships as **static 800/900 instances, not a variable font** — no variable stretch. ObviouslyVariable (FP's display face) is proprietary and cannot ship.
- The scroll-zoom runs on the vendored ScrollTrigger (a hand-rolled rAF loop is kept as fallback only if ScrollTrigger fails to load).
- **Lips mark placement:** the square lips mark (`logo-lips-mark-square.png`) appears NOWHERE on the page except the favicon — it was previously in About/Services/Work/Play/footer, all deleted in v30. The next agent should add it to the red section for real (see BUILD-NOTES.md §5). The original cartoon mascot is in the red lanes; the wordmark is in the pill nav + red lane 1.
- **MENU panel:** Top / The characters is the builder's interpretation of "no section links" (a dead MENU button would be worse). Kirti may prefer MENU as a static label.
- The **scroll scene-change** (hero → red) and the red section's **service pills** belong to the next agent — the red section is kept as-is in v30.
- Reduced-motion and no-JS users get the settled hero with no entrance animation (by design); the walk restores a static row.
- The hero copy is FP's verbatim text **by the client's explicit instruction** — it is not Popbery's own wording. The headline is Kirti's decided Popbery version: **"I'M POPPY!"** (FP's "I'm fly!" adapted to the mascot Poppy, 11 Dec 2026 18:02 IST). FP palette on the hero is likewise the client's first-frame direction.
- Live-phone verification is still outstanding — headless checks prove values and layout, not paint or feel. This build was measured live in a headless browser (first paint, headline/mascot/bleed geometry, bob/travel, scroll-zoom, walk lanes, menu, 0 console errors, 0 overflow, all images loaded); a separate verifier checks it, and Kirti's live phone check is still what counts as verified.

## Still to confirm — needs the client meeting

Services details and final scope, real Work projects, Process timings/details, brand-colour finalisation, all contact details (WhatsApp/Instagram/Email/website), the agency's email that would make a contact form live, layered mascot art for a real walk, left-align scope, real agency info for post-hero sections — and the **4-mascot-types content below the first frame**, which the client said he will tell later (do NOT invent 4 new mascots in the meantime). The red section's scroll scene-change and service pills are the next agent's pass.
