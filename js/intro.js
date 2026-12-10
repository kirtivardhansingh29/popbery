/* ==================================================================
   Popbery v26 — HERO INTRO (Intro Beats agent, 10 Dec 2026)
   The intro IS the hero. There is no overlay, no DOM removal, no
   one-time skip flag, nothing unmounts. The hero's own
   elements play the three beats — black → white → pink — and settle
   into the persistent hero rest state (lavender), where the same
   headline, subline, mascot and options stay put.

   v26 §1 changes vs v25 (Intro Beats agent — bob, replay,
   re-scroll, skip, reduced-motion and the events unchanged
   in §1; bob changed in §2 below):
   - LONGER HOLDS: each beat now holds ~0.8 s+ with its content
     fully present before the next transition. Total ~6.2 s desktop
     / ~6.0 s mobile (was 4.2 s / 4.0 s). Background crossfades are
     0.40 s / 0.35 s — the beats are holds, not crossfades.
   - HEADLINE FULL-SIZE AT FRAME 0: the v25 dock-down is GONE.
     The POPBERY headline renders at its full CSS size from the
     first painted frame and is NEVER scaled below 1.0 — no shrink,
     no docked thumbnail. The only headline motion this file adds
     is the engagement breathing / pop (see below), which scales
     UP from 1.0 to at most 1.05 and returns to exactly 1.0 at
     settle. The topbar wordmark logo is separate and stays at top.

   v26 §2 (Mascot agent, 10 Dec 2026): bob ONLY — bigger in-place
   step illusion (see Bob paragraph below). Master timeline, beat
   timings, headline behaviour, Replay, re-scroll and Skip
   untouched.

   v26 engagement add-on (10 Dec 2026, "flying paper types, very
   engaging karo"): engagement is a goal, not a side effect — but
   it never overrides the locked rules above. The headline is
   alive, not static: it breathes (slow 1.00 → 1.025 grow through
   each hold) and POPS at every beat change (quick 1.045 / 1.05
   peak, eased back to 1.02), then settles back to exactly 1.0 so
   the rest-state clearProps causes no snap. The stage pops with
   it (scale 1 → 1.05, back.out) at each transition, synced with
   the background crossfade — so a transition is a pulse, not a
   flat colour fade (crossfade ease is power1.inOut, not linear).
   The subline and options panel enter with a slight overshoot
   (back.out) instead of a plain ease-out. Amplitudes stay small
   (≤5%): the headline is dominant in every beat, never shrunk,
   never hidden. The mascot bob (v26 §2: the bigger in-place step
   illusion, −12px desktop / −8px mobile — see Bob paragraph)
   keeps running through every beat and after settle, so
   the settled hero stays alive with bob + the CSS breath / wave /
   blink / ring / deco motion. No new elements, no overlay, no
   invented copy, no FP text, no walk claim.

   Timeline (GSAP master, labels beat1/beat2/beat3/settle):
     Beat 1  0.0–1.8s  BLACK:  headline FULL-SIZE from frame 0,
                         mascot centre, bob already running.
                         Hold 1.8 s desktop / 1.7 s mobile.
     Beat 2  1.8–3.8s  WHITE:  bg crossfade 0.4 s; mascot glides
                         down first, then the subline rises masked
                         + scales up, ONE line, above the mascot —
                         never across its eyes. Subline fully in
                         at 3.0 s, holds 0.8 s.
     Beat 3  3.8–5.8s  PINK:   bg crossfade 0.4 s; subline out;
                         mascot back to centre; options row slides
                         up, chips staggered 0.08 s. Options fully
                         in at ~5.0 s, hold 0.8 s.
     Settle  5.8–6.2s  LAVENDER: subline back below the headline,
                         headline eases back to exactly 1.0, skip
                         fades out. Total 6.2 s desktop / 6.0 s mobile.
   Black / white / pink are Kirti's explicit override, NOT a Flying
   Papers colour replica (FP is pale blue-grey → lavender → red).

   First paint: the hero is black from CSS (html.js, set by the inline
   <script> in <head>) and the headline + mascot are visible at FULL
   size and FULL opacity from frame 0 — no autoAlpha:0 start state on
   either (that was the v24 bug: dull olive-grey headline, invisible
   mascot).

   Bob (NOT a walk — honest label): the mascot is ONE flat PNG with
   limbs baked in, so the persistent loop is a whole-image bob —
   an in-place step illusion, never a stride:
   1.0 s/step, −12px desktop / −8px mobile (v26 §2, up from
   −8px / −5px), rotation ±2°, squash 1.02/0.97 at the step peak
   (stretch 0.98/1.02 at the half-step), horizontal rock ±6px,
   no separate wrapper rock (the v24 ±2° wrapper rock that beat
   against the bob is deleted). Worst-case total tilt is ±4°
   (bob ±2° + the CSS wave layer ±2°). The loop NEVER stops: not
   at settle, not on scroll, not on skip. A real stride needs
   layered mascot art — not supplied. The loop lives on
   .mascot-wrap; the ground shadow rides the same clock
   (narrowest/faintest at the step peak, widest/darkest at the
   footfall). CSS float/hop/shadow animations on those elements
   are off while the bob lives (html.v25-bob), so there is exactly
   ONE vertical motion. Reduced motion: no bob at all — the
   mascot is static (see the reduced-motion rule in css/styles.css).

   Replay + re-scroll: a visible "Replay intro" button in the topbar
   (#replayIntro) scrolls to the top and restarts the timeline;
   scrolling back to the hero (scrollY < 10 after passing one
   viewport) re-runs it once per return (debounced). Escape skips.
   Skip jumps to the settled rest state. Reduced motion: no timeline
   at all — hero rest state immediately, mascot static.

   Events (for main.js's particle gate and any other listener):
     document 'popbery:intro-started' — every (re)start: initial play,
       replay button, re-scroll replay.
     document 'popbery:intro-settled' — when the hero settles: natural
       completion AND skip (a skip lands in the settled rest state).

   What this file owns (and nothing else):
   - the hero intro timeline + the persistent bob loop
   - skip / replay / re-scroll / Escape
   - the intro-* / v25-bob classes on <html>
   It does NOT touch js/main.js (scroll-zoom, particles, audio,
   flavour picker, playground) and never starts audio.

   Known interactions with main.js (not bugs in this file):
   - main.js's scroll-zoom writes hero.style.background (inline) and
     the --zoom / --mascot-y variables, but its paintHeroBg() returns
     early while html.intro-running is set, so it cannot fight this
     timeline mid-intro. At settle this file clearProps them so the
     CSS variables own the hero again.
   - main.js's per-letter headline code was deleted in v25 (the
     headline is plain text now); nothing in main.js touches letters.
   ================================================================== */
(function(){
  "use strict";

  var PINK = "#fc0667";      /* stage pink, sampled from the brand wordmarks' lips */
  var LAVENDER = "#CDC2FF";  /* settle — the hero's own lavender */
  var BLACK = "#000000";
  var WHITE = "#ffffff";

  var docEl = document.documentElement;
  var hero = document.getElementById("hero");
  var headline = document.getElementById("megaHeadline");
  var subline = document.getElementById("heroSubline");
  var eyebrow = document.querySelector(".hero-eyebrow");
  var stage = document.getElementById("stage");
  var options = document.getElementById("heroOptions");
  var skipBtn = document.getElementById("introSkip");
  var replayBtn = document.getElementById("replayIntro");
  var mascotImg = document.getElementById("mascotImg");
  var mascotWrap = document.querySelector(".mascot-wrap");
  var mascotShadow = document.querySelector(".mascot-shadow");

  /* Missing hero markup: never strand the user. The hero is fully
     visible without JS, so bailing out here is safe. */
  if (!hero || !headline || !stage) return;

  var reduceMotion = false;
  try { reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  catch (e){}
  var hasGsap = !!(window.gsap && window.gsap.timeline);

  /* ---- events ---- */
  function dispatch(name){
    try { document.dispatchEvent(new CustomEvent(name)); }
    catch (e){}
  }

  /* ---- early exits: no intro, straight to the hero rest state ----
     Reduced motion gets a truly still hero (no timeline, no bob);
     no-GSAP keeps the v23 CSS idle motion instead. Either way the
     hero is fully visible: intro-done lifts the html.js black paint
     and unhides the subline + options. */
  if (reduceMotion || !hasGsap){
    docEl.classList.add("intro-done");
    docEl.classList.remove("intro-running");
    return;
  }
  var gsap = window.gsap;

  /* ---- per-viewport values ---- */
  /* v26 holds: beat 1 holds 1.8 s / 1.7 s with the headline
     full-size; beat 2 holds 0.8 s / 0.85 s with the subline fully
     in; beat 3 holds 0.8 s / 0.89 s with the options fully in.
     bgFade is the crossfade only — the beat is the hold. */
  var DESKTOP = {
    beat2Start:1.8, beat3Start:3.8, settleStart:5.8,
    bgFade:0.4,
    glideY:48, subDur:0.8, subStart:2.2,
    panelStart:4.0, titleStart:4.2, chipStart:4.3,
    bob:12, bobMid:6, rockX:6
  };
  var MOBILE = {
    beat2Start:1.7, beat3Start:3.6, settleStart:5.6,
    bgFade:0.35,
    glideY:32, subDur:0.7, subStart:2.05,
    panelStart:3.8, titleStart:4.0, chipStart:4.1,
    bob:8, bobMid:4, rockX:6
  };
  function currentConfig(){
    return window.innerWidth <= 767 ? MOBILE : DESKTOP;
  }
  var cfg = currentConfig();

  var master = null, bob = null;
  var built = false, playing = false, settled = false, skipped = false;
  var pendingPlay = false;

  /* ---- mascot image failure must never stall or break the intro:
     the text + colours carry it, the img just disappears. ---- */
  if (mascotImg){
    mascotImg.addEventListener("error", function(){ mascotImg.style.display = "none"; });
    if (mascotImg.complete && mascotImg.naturalWidth === 0)
      mascotImg.style.display = "none";
  }

  /* ---- the persistent BOB loop (honest label: a bob, not a walk).
     One 1.0 s timeline, repeat -1, on .mascot-wrap + the ground
     shadow. Created immediately (before fonts resolve) so the mascot
     is already moving in frame 0, and NEVER killed: not at settle,
     not on scroll, not on skip, not on replay. Only a viewport
     breakpoint change rebuilds it (amplitude differs), which is safe
     at any moment because it owns no hero state. ---- */
  function buildBob(c){
    if (!mascotWrap) return;
    if (bob) bob.kill();
    docEl.classList.add("v25-bob");
    /* xPercent keeps the shadow centred (its CSS centres it with
       translateX(-50%)); GSAP must own that axis or a resize would
       strand the shadow off-centre in stale pixels. */
    if (mascotShadow) gsap.set(mascotShadow, {xPercent:-50, scaleX:1, opacity:0.35});
    bob = gsap.timeline({repeat:-1, defaults:{ease:"sine.inOut"}});
    bob
      .to(mascotWrap, {y:-c.bob, rotation:2, scaleX:1.02, scaleY:0.97, duration:0.25}, 0)
      .to(mascotWrap, {y:0, rotation:0, scaleX:1, scaleY:1, duration:0.25}, 0.25)
      .to(mascotWrap, {y:-c.bobMid, rotation:-2, scaleX:0.98, scaleY:1.02, duration:0.25}, 0.5)
      .to(mascotWrap, {y:0, rotation:0, scaleX:1, scaleY:1, duration:0.25}, 0.75)
      .to(mascotWrap, {x:-c.rockX, duration:0.25}, 0)
      .to(mascotWrap, {x:0, duration:0.25}, 0.25)
      .to(mascotWrap, {x:c.rockX, duration:0.25}, 0.5)
      .to(mascotWrap, {x:0, duration:0.25}, 0.75);
    if (mascotShadow){
      bob
        .to(mascotShadow, {scaleX:0.78, opacity:0.20, duration:0.25}, 0)
        .to(mascotShadow, {scaleX:1, opacity:0.35, duration:0.25}, 0.25)
        .to(mascotShadow, {scaleX:0.90, opacity:0.27, duration:0.25}, 0.5)
        .to(mascotShadow, {scaleX:1, opacity:0.35, duration:0.25}, 0.75);
    }
  }

  /* ---- intro start state (applied at build AND before every
     replay, so a restart never inherits the settled rest state).
     Headline + mascot are NEVER hidden and the headline starts at
     exactly scale 1.0 (full CSS size) — the breathing / pop
     tweens in the timeline only ever scale UP from here. The
     eyebrow is not touched either — it stays visible through
     every beat and at rest. ---- */
  function applyStartState(){
    gsap.set(hero, {backgroundColor:BLACK});
    gsap.set(headline, {scale:1});
    if (subline) gsap.set(subline, {scale:0.55, y:48, autoAlpha:0,
                                     clipPath:"inset(100% 0% 0% 0%)"});
    gsap.set(stage, {y:0, scale:1});
    if (options){
      gsap.set(options, {y:60, autoAlpha:0});
      var title = options.querySelector(".hero-options-title");
      var chips = options.querySelectorAll(".hero-option-chip");
      if (title) gsap.set(title, {autoAlpha:0});
      if (chips.length) gsap.set(chips, {y:60, autoAlpha:0});
    }
    if (skipBtn) gsap.set(skipBtn, {autoAlpha:1});
  }

  /* ---- the master timeline ---- */
  function buildMaster(c){
    applyStartState();
    var title = options ? options.querySelector(".hero-options-title") : null;
    var chips = options ? options.querySelectorAll(".hero-option-chip") : [];

    master = gsap.timeline({defaults:{ease:"power3.out"}, onComplete:onSettled});

    /* Beat-transition POP (engagement add-on): headline + stage
       pulse together at each beat change so the transition reads
       as a beat, not a flat crossfade. Headline peaks at 1.045 /
       1.05 and eases back to 1.02; stage peaks at 1.05 (back.out)
       and returns to 1. The pops are placed at absolute times so
       the hold drifts below never overlap them. */
    function popAt(t, hlPeak){
      master.to(headline, {scale:hlPeak, duration:0.18, ease:"power2.out"}, t)
            .to(headline, {scale:1.02, duration:0.4, ease:"power2.inOut"}, t + 0.18);
      master.to(stage, {scale:1.05, duration:0.22, ease:"back.out(1.5)"}, t)
            .to(stage, {scale:1, duration:0.45, ease:"power2.inOut"}, t + 0.22);
    }

    /* BEAT 1 — BLACK: headline is full-size from frame 0 (CSS) and
       breathes — a slow 1.00 → 1.025 grow through the hold, so the
       first beat is alive, not a still. The mascot is already
       centre, bobbing. */
    master.addLabel("beat1", 0)
      .to(headline, {scale:1.025, duration:c.beat2Start, ease:"sine.inOut"}, 0);

    /* BEAT 2 — WHITE: bg crossfade, eased (never a flash-cut, never
       a flat linear fade); mascot glides down FIRST, then the
       subline scales UP + rises masked with a slight overshoot
       (back.out — playful, not plain). One line at 76px desktop. */
    master.addLabel("beat2", c.beat2Start)
      .to(hero, {backgroundColor:WHITE, duration:c.bgFade, ease:"power1.inOut"}, c.beat2Start)
      .to(stage, {y:c.glideY, duration:0.6, ease:"power3.inOut"}, c.beat2Start);
    popAt(c.beat2Start, 1.045);
    if (subline)
      master.to(subline, {scale:1, y:0, autoAlpha:1,
                          clipPath:"inset(0% 0% 0% 0%)",
                          duration:c.subDur, ease:"back.out(1.3)"}, c.subStart);
    /* Beat 2 hold drift: headline keeps breathing 1.02 → 1.03. */
    master.to(headline, {scale:1.03, duration:c.beat3Start - (c.beat2Start + 0.58),
                         ease:"sine.inOut"}, c.beat2Start + 0.58);

    /* BEAT 3 — PINK: bg crossfade, eased; subline fades out + rises;
       mascot glides back to CENTRE (never shrunk into a corner);
       options row slides up with a slight overshoot; title fades;
       chips rise, 0.08 s stagger. */
    master.addLabel("beat3", c.beat3Start)
      .to(hero, {backgroundColor:PINK, duration:c.bgFade, ease:"power1.inOut"}, c.beat3Start)
      .to(stage, {y:0, duration:0.6, ease:"power3.inOut"}, c.beat3Start);
    popAt(c.beat3Start, 1.05);
    if (subline)
      master.to(subline, {autoAlpha:0, y:-30, duration:0.4,
                          ease:"power1.inOut"}, c.beat3Start);
    if (options)
      master.to(options, {y:0, autoAlpha:1, duration:0.6,
                          ease:"back.out(1.2)"}, c.panelStart);
    if (title)
      master.to(title, {autoAlpha:1, duration:0.4, ease:"power1.inOut"}, c.titleStart);
    for (var i = 0; i < chips.length; i++){
      master.to(chips[i], {y:0, autoAlpha:1, duration:0.45, ease:"back.out(1.4)"},
                c.chipStart + i * 0.08);
    }
    /* Beat 3 hold drift: headline keeps breathing 1.02 → 1.03. */
    master.to(headline, {scale:1.03, duration:c.settleStart - (c.beat3Start + 0.58),
                         ease:"sine.inOut"}, c.beat3Start + 0.58);

    /* SETTLE — LAVENDER: bg crossfade, eased; subline settles back
       below the headline; headline eases back to exactly 1.0 and
       the stage to exactly 1, so the rest-state clearProps causes
       no snap; skip fades out. NOTHING is removed: the intro ends
       in the hero rest state, and the bob + CSS idle motion keep
       the settled hero alive. */
    master.addLabel("settle", c.settleStart)
      .to(hero, {backgroundColor:LAVENDER, duration:c.bgFade, ease:"power1.inOut"}, c.settleStart)
      .to(headline, {scale:1, duration:c.bgFade, ease:"power2.inOut"}, c.settleStart)
      .to(stage, {scale:1, duration:c.bgFade, ease:"power2.inOut"}, c.settleStart);
    if (subline)
      master.to(subline, {scale:1, y:0, autoAlpha:1,
                          clipPath:"inset(0% 0% 0% 0%)",
                          duration:0.35, ease:"power3.out"}, c.settleStart);
    if (skipBtn)
      master.to(skipBtn, {autoAlpha:0, duration:0.3, ease:"power1.inOut"}, c.settleStart);

    master.pause();
    return master;
  }

  /* ---- rest state: jump every intro element to its settled values
     in one synchronous step. clearProps hands transform / opacity /
     clip-path back to CSS, so the hero rests exactly as it would with
     no JS — and main.js's scroll-zoom variables own it again. The
     bob is NOT touched: it keeps running. ---- */
  function applyRestState(){
    if (master) master.pause();
    var targets = [headline, stage];
    if (subline) targets.push(subline);
    if (eyebrow) targets.push(eyebrow);
    if (options){
      targets.push(options);
      var title = options.querySelector(".hero-options-title");
      var chips = options.querySelectorAll(".hero-option-chip");
      if (title) targets.push(title);
      for (var i = 0; i < chips.length; i++) targets.push(chips[i]);
    }
    gsap.set(targets, {clearProps:"transform,opacity,visibility,clipPath"});
    /* Also clear main.js's inline hero background (shorthand) so the
       CSS --hero-bg variable owns the colour again. */
    gsap.set(hero, {clearProps:"backgroundColor,background"});
    if (skipBtn) gsap.set(skipBtn, {clearProps:"opacity,visibility"});
    docEl.classList.remove("intro-running");
    docEl.classList.add("intro-done");
    playing = false;
    settled = true;
  }

  /* ---- settle: natural completion AND skip both land here. ---- */
  function onSettled(){
    applyRestState();
    dispatch("popbery:intro-settled");
  }

  /* ---- (re)start: the one path for initial play, replay button
     and re-scroll replay. Re-applies the start state, then plays
     from 0. ---- */
  function startIntro(){
    if (!built || !master) { pendingPlay = true; return; }
    applyStartState();
    docEl.classList.add("intro-running");
    docEl.classList.remove("intro-done");
    settled = false;
    skipped = false;
    playing = true;
    master.restart();
    dispatch("popbery:intro-started");
  }

  /* ---- skip: immediate jump to the settled hero rest state.
     Works before the intro is built too (fonts still loading) — the
     skipped flag stops the pending play from starting. ---- */
  function skipIntro(){
    if (settled) return;
    skipped = true;
    onSettled();
  }
  if (skipBtn) skipBtn.addEventListener("click", skipIntro);
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape" || e.key === "Esc") skipIntro();
  });

  /* ---- replay button: scroll to the top, then restart. Instant
     scroll under reduced motion, smooth otherwise; if the smooth
     scroll is still travelling after 650 ms it is forced to the top
     so the intro restarts on screen. ---- */
  function replayIntro(){
    if (!built || !master){
      pendingPlay = true;
      try { window.scrollTo(0, 0); } catch (e){}
      return;
    }
    if (reduceMotion){
      try { window.scrollTo(0, 0); } catch (e){}
      return;
    }
    if ((window.scrollY || window.pageYOffset || 0) < 10){
      startIntro();
      return;
    }
    try { window.scrollTo({top:0, behavior:"smooth"}); }
    catch (e){ try { window.scrollTo(0, 0); } catch (e2){} }
    setTimeout(function(){
      try { window.scrollTo(0, 0); } catch (e){}
      startIntro();
    }, 650);
  }
  if (replayBtn) replayBtn.addEventListener("click", replayIntro);

  /* ---- re-scroll: scrolling back to the hero re-runs the intro
     once per return. Debounced (playing flag + 1500 ms gap), skipped
     under reduced motion and while the intro is already playing. ---- */
  var hasLeftHero = false, lastReplayAt = 0;
  function onScroll(){
    var y = window.scrollY || window.pageYOffset || 0;
    if (y > window.innerHeight) hasLeftHero = true;
    if (y < 10 && hasLeftHero && !playing && !reduceMotion && built && master){
      var now = Date.now();
      if (now - lastReplayAt < 1500) return;
      lastReplayAt = now;
      hasLeftHero = false;
      replayIntro();
    }
  }
  window.addEventListener("scroll", onScroll, {passive:true});

  /* ---- resize: only the bob is rebuilt (its amplitude differs per
     breakpoint). The master keeps the config it was built with — its
     values differ only in glide/bob amplitude, and rebuilding it
     mid-intro would strand the hero. ---- */
  var lastIsMobile = window.innerWidth <= 767;
  window.addEventListener("resize", function(){
    var isMobile = window.innerWidth <= 767;
    if (isMobile !== lastIsMobile){
      lastIsMobile = isMobile;
      cfg = currentConfig();
      buildBob(cfg);
    }
  });

  /* ---- fonts gate: the intro starts only after the display face
     is actually loaded (Barlow Condensed 900, the headline weight),
     with an 800 ms timeout fallback — then it runs regardless, on the
     fallback stack, rather than stranding the user on black. ---- */
  function fontsReady(){
    var timeout = new Promise(function(res){ setTimeout(res, 800); });
    if (document.fonts && document.fonts.load){
      var loads = [
        document.fonts.load('900 112px "Barlow Condensed"'),
        document.fonts.load('800 76px "Archivo"')
      ].map(function(p){ return p.catch(function(){}); });
      return Promise.race([Promise.all(loads), timeout]);
    }
    return timeout;
  }

  /* ---- go: black hero + visible skip + bobbing mascot from the
     first paint (main.js already wrote inline lavender; take the
     background back NOW, before the font wait). ---- */
  docEl.classList.add("intro-running");
  hero.style.backgroundColor = BLACK;
  buildBob(cfg);

  /* QA handle: set early (introTimeline null until built), refreshed
     after build. main.js checks window.__popberyV25's EXISTENCE to
     decide whether the intro owns the hero, so that name must stay;
     __popberyV26 is the same object under the current version. */
  window.__popberyV25 = { introTimeline:null, replayIntro:replayIntro, version:"v26" };
  window.__popberyV26 = window.__popberyV25;

  fontsReady().then(function(){
    if (skipped) return; /* user skipped during the font wait */
    cfg = currentConfig();
    buildMaster(cfg);
    built = true;
    window.__popberyV25 = { introTimeline:master, replayIntro:replayIntro, version:"v26" };
    window.__popberyV26 = window.__popberyV25;
    if (pendingPlay){ pendingPlay = false; startIntro(); return; }
    startIntro();
  });
})();
