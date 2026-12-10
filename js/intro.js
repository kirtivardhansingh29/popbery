/* ==================================================================
   Popbery v24 — INTRO (Animation agent, 10 Dec 2026)
   Implements MOTION-SPEC.md (~/workspace/popbery/build-v24/):
   black → white → pink starting animations, Flying Papers beats 1–3
   as a deliberate Popbery override (FP has no black/white/pink stage),
   GSAP 3.12.5 master timeline + nested stage timelines + a separate
   1.0 s/step walk loop, gsap.matchMedia branches for desktop 1440px
   and mobile 390px.

   What this file owns (and nothing else):
   - the #intro overlay: build, play, skip, outro, removal
   - scroll lock during the intro, sessionStorage "seen" flag
   - hero-entrance hold (html.intro-running) + particle-"P" demotion
   - reduced-motion / no-GSAP / returning-visit early exits (hero shows)
   It does NOT touch the v23 hero or any section: js/main.js is
   verbatim v23 and keeps owning scroll-zoom (hand-rolled rAF loop, NOT
   ScrollTrigger — no ScrollTrigger is created anywhere in this build,
   so MOTION-SPEC §6 rule 4 is satisfied vacuously: the rAF loop is
   inert while scroll is locked), flavour picker, playground,
   particles and audio (default-off, first tap, mute toggle).

   Honest limits (see also MOTION-SPEC.md §2, BUILD-NOTES.md):
   - The mascot is ONE flat PNG (limbs baked in). The walk is a
     whole-image transform only: bob / tilt capped ±4° / squash / rock
     + a separate ground-shadow element. No real stride is claimed.
   - "Waving" is a baked pose; the walk adds only a gentle ±2° rock.
     A true 15–20° stride and a real wave need separated layers.
   - The delivered mascot PNG had an opaque WHITE background; the intro
     uses the flood-fill cutout (assets/mascots/mascot-lips-v2-cutout.png,
     background keyed to transparent, eyes/hand whites preserved).
     The original white-bg file is kept on disk, untouched.
   - Option labels (Branding / Social Media / Campaigns / Content) are
     PLACEHOLDERS (TBC) — the real services list is still unknown.
   - QA handle: window.__popberyIntro = { master, walkLoop, endIntro }
     so timed frames can be checked by seeking to timeline labels
     (stage1 / stage2 / stage3 / outro).
   ================================================================== */
(function(){
  "use strict";

  var SEEN_KEY = "popbery-intro-seen";
  var PINK = "#fc0667"; /* reconciled stage pink — BUILD-NOTES.md §11 */

  var intro = document.getElementById("intro");
  if (!intro) return;

  function removeIntro(){
    if (intro.parentNode) intro.parentNode.removeChild(intro);
  }
  function sessionSeen(){
    try { return window.sessionStorage.getItem(SEEN_KEY) === "1"; }
    catch (e){ return false; }
  }
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  catch (e){}

  /* --- early exits: no intro, straight to the v23 hero --- */
  if (sessionSeen() || reduceMotion || !window.gsap || !window.gsap.matchMedia){
    removeIntro();
    return;
  }
  var gsap = window.gsap;

  /* --- intro start state (first paint is already black via CSS) --- */
  intro.setAttribute("aria-hidden", "false");
  document.documentElement.classList.add("intro-running");
  document.body.style.overflow = "hidden"; /* scroll locked until outro */
  var particleBg = document.getElementById("particleBg");
  if (particleBg) particleBg.style.opacity = "0"; /* particle "P": 0 at first hero frame */

  var ended = false;
  var building = false; /* true while buildIntro runs (mm.revert guard) */
  var master = null, walkLoop = null, waveTween = null, discTween = null;
  var mm = null;

  /* Mascot image failure must never stall or break the intro: the
     text + colours carry it, the img just disappears. */
  var mascotImg = document.getElementById("intro-mascot");
  if (mascotImg){
    mascotImg.addEventListener("error", function(){ mascotImg.style.display = "none"; });
    if (mascotImg.complete && mascotImg.naturalWidth === 0)
      mascotImg.style.display = "none";
  }

  function endIntro(){
    if (ended) return;
    ended = true;
    if (master) master.kill();
    if (walkLoop) walkLoop.kill();
    if (waveTween) waveTween.kill();
    if (discTween) discTween.kill();
    /* Stop matchMedia rebuilding the intro on resize. Skipped while a
       build is running (reverting mid-setup is unsafe); the ended flag
       already blocks any later rebuild in that case. */
    if (mm && !building){ try { mm.revert(); } catch (e){} }
    document.documentElement.classList.remove("intro-running");
    document.body.style.overflow = "";
    /* Particle "P" fades in only >= 1.0 s after the outro ends, then
       the inline opacity is cleared so main.js's scroll-linked
       --fade variable owns the canvas opacity again. */
    if (particleBg){
      setTimeout(function(){
        if (!window.gsap) return;
        window.gsap.to(particleBg, {opacity:1, duration:0.8, ease:"power1.inOut",
          onComplete:function(){ particleBg.style.opacity = ""; }});
      }, 1000);
    }
    removeIntro();
    try { window.sessionStorage.setItem(SEEN_KEY, "1"); } catch (e){}
    /* Focus lands on the hero h1 (a11y); preventScroll keeps the
       viewport exactly where the outro left it. */
    var h1 = document.getElementById("megaHeadline");
    if (h1 && h1.focus){
      try { h1.focus({preventScroll:true}); }
      catch (e){ try { h1.focus(); } catch (e2){} }
    }
  }

  /* Skip: immediate jump to the interactive hero (< 100 ms). No outro
     slide is played — endIntro() removes the overlay directly. */
  var skipBtn = document.getElementById("intro-skip");
  if (skipBtn) skipBtn.addEventListener("click", function(){ endIntro(); });

  /* Intro never blocks on fonts: document.fonts.ready with an 800 ms
     timeout fallback, then run regardless (fallback stacks in CSS). */
  function fontsReady(){
    var timeout = new Promise(function(res){ setTimeout(res, 800); });
    if (document.fonts && document.fonts.ready){
      return Promise.race([document.fonts.ready, timeout]);
    }
    return timeout;
  }

  /* Per-viewport values (MOTION-SPEC.md §3). Width changes in the spec
     (mascot 340→300→180 / 220→200→130) are implemented as wrapper
     SCALE, never width animation: shrink = 300/340 etc. Mobile title
     timing (4.3→4.7 s) is the desktop timing shifted by the 0.3 s
     stage delta — the spec names desktop only. Mobile rock ±4 px is
     proportional to the spec's mobile bob (−5 px vs desktop −8 px). */
  var DESKTOP = {
    s2:2.0, s3:4.0, s4:6.0, outroDur:0.6,
    headlineDur:1.1, headlineScale:0.17, dockYvh:-38,
    mascotW:340, shrink:300/340, cornerW:180, cornerXvw:6,
    subDur:1.2, subStart:2.35,
    panelDur:0.7, panelStart:4.35, titleStart:4.6, chipStart:4.75,
    bob:8, bobMid:4, rockX:6
  };
  var MOBILE = {
    s2:1.9, s3:3.7, s4:5.6, outroDur:0.5,
    headlineDur:1.0, headlineScale:0.23, dockYvh:-40,
    mascotW:220, shrink:200/220, cornerW:130, cornerXvw:5,
    subDur:1.0, subStart:2.25,
    panelDur:0.6, panelStart:4.25, titleStart:4.3, chipStart:4.55,
    bob:5, bobMid:2.5, rockX:4
  };

  function buildIntro(cfg){
    building = true;
    var vw = window.innerWidth, vh = window.innerHeight;
    var bg = document.getElementById("intro-bg");
    var headline = document.getElementById("intro-headline");
    var wordmark = document.getElementById("intro-logo-wordmark");
    var subline = document.getElementById("intro-subline");
    var wrap = document.getElementById("intro-mascot-wrap");
    var mascot = document.getElementById("intro-mascot");
    var disc = document.getElementById("intro-disc");
    var shadow = document.getElementById("intro-shadow");
    var options = document.getElementById("intro-options");
    var title = document.getElementById("intro-options-title");
    var chips = document.querySelectorAll(".intro-option-chip");
    var skip = document.getElementById("intro-skip");
    if (!bg || !headline || !wordmark || !subline || !wrap || !mascot ||
        !disc || !shadow || !options || !title || !skip) {
      building = false;
      endIntro(); /* missing intro markup: never strand the user on black */
      return;
    }

    /* Corner position (Stage 3): left 6vw/5vw, bottom 8vh, mascot
       centre = edge + half its corner width. Base centre is
       (50vw, 58vh) — the glide is an absolute x/y transform. */
    var dockY = Math.round(vh * cfg.dockYvh / 100);
    var cornerScale = cfg.cornerW / cfg.mascotW;
    var targetCx = (cfg.cornerXvw / 100) * vw + cfg.cornerW / 2;
    var targetCy = vh - 0.08 * vh - cfg.cornerW / 2;
    var cornerDx = Math.round(targetCx - vw / 2);
    var cornerDy = Math.round(targetCy - 0.58 * vh);

    /* ---- initial states (all hidden; black bg is already showing) ---- */
    /* bg colour is set explicitly (not read from computed style) so the
       crossfade tweens start from a known value in every environment. */
    gsap.set(bg, {backgroundColor:"#000000"});
    gsap.set(headline, {xPercent:-50, yPercent:-50, scale:1, autoAlpha:0});
    gsap.set(wordmark, {autoAlpha:0});
    gsap.set(subline, {xPercent:-50, yPercent:-50, scale:0.55, y:48,
                        autoAlpha:0, clipPath:"inset(100% 0% 0% 0%)"});
    gsap.set(wrap, {xPercent:-50, yPercent:-50, x:0, y:30, scale:1, autoAlpha:0});
    gsap.set(disc, {xPercent:-50, yPercent:-50, scale:1});
    gsap.set(shadow, {xPercent:-50, scaleX:1, opacity:0.35});
    gsap.set(mascot, {x:0, y:0, rotation:0, scaleX:1, scaleY:1});
    gsap.set(options, {yPercent:-50, y:vh, autoAlpha:0});
    gsap.set(title, {autoAlpha:0});
    gsap.set(chips, {y:60, autoAlpha:0});
    gsap.set(skip, {autoAlpha:0, color:"#ffffff"});

    /* ---- walk loop: separate 1.0 s timeline, repeat -1, one clock
       for mascot + shadow. 1.00 s frame === 0.00 s frame (no hitch).
       Whole-image transform only; tilt capped ±4° (spec §2/§5).
       Created UNPAUSED and nested in the master at 0.15 s (below):
       a paused child would neither render on seek nor advance with
       the parent (verified against GSAP 3.12.5 in Node), and nesting
       makes QA seeks land the walk pose at the correct local time. */
    walkLoop = gsap.timeline({repeat:-1, defaults:{ease:"sine.inOut"}});
    walkLoop
      .to(mascot, {y:-cfg.bob, rotation:3, scaleX:1.01, scaleY:0.98, duration:0.25}, 0)
      .to(mascot, {y:0, rotation:0, scaleX:1, scaleY:1, duration:0.25}, 0.25)
      .to(mascot, {y:-cfg.bobMid, rotation:-2, scaleX:0.99, scaleY:1.01, duration:0.25}, 0.5)
      .to(mascot, {y:0, rotation:0, scaleX:1, scaleY:1, duration:0.25}, 0.75)
      /* horizontal rock, phase-shifted 0.25 s from the bob; net
         displacement over any full cycle is exactly zero */
      .to(mascot, {x:-cfg.rockX, duration:0.25}, 0)
      .to(mascot, {x:0, duration:0.25}, 0.25)
      .to(mascot, {x:cfg.rockX, duration:0.25}, 0.5)
      .to(mascot, {x:0, duration:0.25}, 0.75)
      /* ground shadow, same clock: smallest + lightest at the top */
      .to(shadow, {scaleX:0.82, opacity:0.22, duration:0.25}, 0)
      .to(shadow, {scaleX:1, opacity:0.35, duration:0.25}, 0.25)
      .to(shadow, {scaleX:0.92, opacity:0.28, duration:0.25}, 0.5)
      .to(shadow, {scaleX:1, opacity:0.35, duration:0.25}, 0.75);

    /* Wave suggestion (baked pose — spec §5.4): gentle ±2° rock on
       the WRAPPER (its rotation is free: glides use x/y/scale),
       0.5 s period. If it reads as a wobble in QA, the honest fix is
       separated arm layers — not a bigger rotation. */
    waveTween = gsap.timeline({repeat:-1, defaults:{ease:"sine.inOut"}});
    waveTween
      .to(wrap, {rotation:2, duration:0.125}, 0)
      .to(wrap, {rotation:-2, duration:0.25}, 0.125)
      .to(wrap, {rotation:0, duration:0.125}, 0.375);

    /* Cream disc pulse, 2.0 s period (v23 disc, carried into intro). */
    discTween = gsap.to(disc, {scale:1.03, duration:1, ease:"sine.inOut",
                                yoyo:true, repeat:-1});

    function freezeWalk(){
      /* Outro: freeze on the neutral "feet together" frame, never
         mid-stride; shadow settles to 0.25 over 0.3 s. */
      if (walkLoop) walkLoop.pause(0);
      if (waveTween) waveTween.kill();
      if (discTween) discTween.kill();
      gsap.set(wrap, {rotation:0});
      gsap.to(shadow, {opacity:0.25, duration:0.3, ease:"power1.inOut"});
    }

    /* ---- master timeline (labels, not magic numbers) ---- */
    master = gsap.timeline({defaults:{ease:"power3.out"}});

    /* STAGE 1 — BLACK (0 → s2): headline scales DOWN to docked
       top-centre (FP Beat 1); mascot fades/rises in, then walks. */
    master.addLabel("stage1", 0)
      .to(headline, {scale:cfg.headlineScale, y:dockY,
                     duration:cfg.headlineDur, ease:"power3.inOut"}, 0)
      .to(headline, {autoAlpha:1, duration:0.25, ease:"power1.inOut"}, 0)
      .to(wrap, {y:0, autoAlpha:1, duration:0.6, ease:"power3.out"}, 0.15)
      .to(skip, {autoAlpha:1, duration:0.3, ease:"power1.inOut"}, 0.8)
      /* Walk / wave / disc start at 0.15 s as nested children, so they
         play with the master AND render correctly on a QA seek. */
      .add(walkLoop, 0.15)
      .add(waveTween, 0.15)
      .add(discTween, 0.15)

    /* STAGE 2 — WHITE (s2 → s3): bg crossfade (never a flash-cut);
       docked headline crossfades to the wordmark in the same box;
       mascot glides down + shrinks; subline scales UP + masked rise
       (FP Beat 2: no rotation, no per-letter stagger). */
      .addLabel("stage2", cfg.s2)
      .to(bg, {backgroundColor:"#ffffff", duration:0.35, ease:"none"}, cfg.s2)
      .to(headline, {autoAlpha:0, duration:0.3, ease:"power1.inOut"}, cfg.s2)
      .to(wordmark, {autoAlpha:1, duration:0.3, ease:"power1.inOut"}, cfg.s2)
      .to(skip, {color:"#000000", duration:0.35, ease:"none"}, cfg.s2)
      .to(wrap, {y:40, scale:cfg.shrink, duration:0.6, ease:"power3.inOut"}, cfg.s2)
      .to(subline, {scale:1, y:0, autoAlpha:1, clipPath:"inset(0% 0% 0% 0%)",
                    duration:cfg.subDur, ease:"power3.out"}, cfg.subStart)

    /* STAGE 3 — PINK (s3 → s4): bg crossfade to #fc0667; subline
       fades out + rises; mascot glides to the bottom-left corner,
       still walking on its cream disc; options panel slides UP
       (FP Beat 3); title fades; chips rise, 0.08 s stagger. */
      .addLabel("stage3", cfg.s3)
      .to(bg, {backgroundColor:PINK, duration:0.35, ease:"none"}, cfg.s3)
      .to(subline, {autoAlpha:0, y:-30, duration:0.5, ease:"power1.inOut"}, cfg.s3)
      .to(skip, {color:"#ffffff", duration:0.35, ease:"none"}, cfg.s3)
      .to(wrap, {x:cornerDx, y:cornerDy, scale:cornerScale,
                 duration:0.8, ease:"power3.inOut"}, cfg.s3)
      .to(options, {y:0, autoAlpha:1, duration:cfg.panelDur, ease:"power3.out"}, cfg.panelStart)
      .to(title, {autoAlpha:1, duration:0.4, ease:"power1.inOut"}, cfg.titleStart);
    for (var i = 0; i < chips.length; i++){
      master.to(chips[i], {y:0, autoAlpha:1, duration:0.45, ease:"back.out(1.4)"},
                cfg.chipStart + i * 0.08);
    }

    /* OUTRO (s4 → s4+outroDur): walk freezes neutral, the hero
       entrance is un-paused so it plays as the curtain lifts and
       lands ~7.4 s, the overlay slides UP; endIntro() removes it. */
    master.addLabel("outro", cfg.s4)
      .add(freezeWalk, cfg.s4)
      .add(function(){ document.documentElement.classList.remove("intro-running"); }, cfg.s4)
      .to(intro, {yPercent:-100, opacity:0.9,
                  duration:cfg.outroDur, ease:"power3.inOut"}, cfg.s4)
      .add(endIntro, cfg.s4 + cfg.outroDur);

    /* QA handle: seek to labels (stage1/stage2/stage3/outro) to check
       timed frames without waiting out the full 6.6 s. */
    window.__popberyIntro = { master: master, walkLoop: walkLoop, endIntro: endIntro };
    building = false;
  }

  /* ONE matchMedia, two viewport branches (reduced-motion is an early
     exit above, equivalent to the spec's third branch). A breakpoint
     change mid-intro reverts and rebuilds — the intro restarts
     cleanly rather than leaving a half-animated overlay. */
  fontsReady().then(function(){
    if (ended) return;
    mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", function(){
      if (ended) return function(){};
      buildIntro(DESKTOP);
      return function(){ master = walkLoop = waveTween = discTween = null; };
    });
    mm.add("(max-width: 767px)", function(){
      if (ended) return function(){};
      buildIntro(MOBILE);
      return function(){ master = walkLoop = waveTween = discTween = null; };
    });
  });
})();
