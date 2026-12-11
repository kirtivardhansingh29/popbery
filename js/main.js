(function(){
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- marquee content ---------- */
  /* Agency-neutral words (v27): Popbery is a marketing agency, so the
     marquee names agency services. No invented claims. */
  var chunk = "<span>POPBERY</span><span class='alt'>✦</span><span>BRANDING</span><span class='alt'>✦</span><span>SOCIAL</span><span class='alt'>✦</span><span>CAMPAIGNS</span><span class='alt'>✦</span><span>CONTENT</span><span class='alt'>✦</span>";
  var marqueeTrack = document.getElementById("marqueeTrack");
  if (marqueeTrack) marqueeTrack.innerHTML = chunk + chunk + chunk + chunk;

  /* ---------- headline (v25) ----------
     The headline is plain text now (<h1 id="megaHeadline">POPBERY</h1>,
     no per-letter spans). The v24 letter machinery — staggered
     entrance, infinite idle wave, pointer lift/tilt on individual
     letters — is DELETED, not disabled: Flying Papers' headline
     never dances per-letter, and neither does this one. */

  /* ---------- hero scroll zoom (v25: ScrollTrigger) ----------
     The scroll-zoom is a scrubbed ScrollTrigger on the SAME persistent
     #megaHeadline element from load (plain text, no per-letter spans):
     trigger '.hero-scroll', start 'top top', end '+=150%', pin true,
     scrub 0.5. Scrub means scrolling back REVERSES the zoom — that
     is the re-scroll behaviour; there are no one-way animations.
     Headline scales to ~3x desktop (2.6x mobile) so it CROPS past the
     viewport (overflow hidden on .hero clips it, by design — v24
     capped at 1.6x and never clipped). The mascot (#stage) slides
     down/out and fades; the hero background sweeps violet #8584bd
     -> pink #FF0A6B (v29: the stage is FP violet, not lavender).
     Reduced motion: no scroll-zoom at all, the hero rests at natural
     size.
     If ScrollTrigger is missing (vendored file failed to load), the
     old hand-rolled rAF loop runs instead — see initLegacyScroll()
     below. That is the ONLY place the rAF loop lives. */
  var heroScroll = document.querySelector(".hero-scroll");
  var hero = document.getElementById("hero");
  var stage = document.getElementById("stage");
  var bigword = document.getElementById("bigword");
  var bigWordText = document.getElementById("bigWordText");
  var lav = [133,132,189], pink = [255,10,107]; /* violet #8584bd -> pink #FF0A6B */
  var heroEased = 0; /* scroll progress 0..1, shared with the particle layer */
  var currentFade = 1; /* --fade value the hero currently carries */
  var lastBg = "";
  /* background: smootherstep of scroll progress, violet -> pink.
     v29: no intro owns the hero any more (js/intro.js deleted), so
     there is no intro-running guard here — scroll progress owns the
     background from the first paint. */
  function paintHeroBg(p){
    if (!hero) return;
    var bgP = p * p * (3 - 2 * p);
    var bg = "rgb(" +
      Math.round(lav[0] + (pink[0]-lav[0]) * bgP) + "," +
      Math.round(lav[1] + (pink[1]-lav[1]) * bgP) + "," +
      Math.round(lav[2] + (pink[2]-lav[2]) * bgP) + ")";
    if (bg !== lastBg){ lastBg = bg; hero.style.background = bg; }
  }
  /* scheme flip mid-visit: re-derive the violet end and repaint.
     v29: the hero stage stays FP violet #8584bd in both schemes. */
  var schemeMq = window.matchMedia("(prefers-color-scheme: dark)");
  function onScheme(){
    lav = [133,132,189];
    lastBg = "";
    paintHeroBg(heroEased);
  }
  if (schemeMq.addEventListener) schemeMq.addEventListener("change", onScheme);

  /* ---------- tap-burst canvas gate (fg only) ----------
     v29-unslop: the ambient bg layer is deleted, so the gate only
     fades the fg canvas (tap bursts) in with the first frame. The
     old gate waited for the intro to settle; the intro is deleted,
     so there is nothing to wait for — the hero IS the first frame.
     Reduced motion opens the gate at once too (the canvas is inert
     until a tap; reduced motion never bursts). */
  var particleFgEl = document.getElementById("particleFg");
  var particleGate = 0;
  function syncParticleOpacity(){
    if (particleFgEl) particleFgEl.style.opacity = particleGate.toFixed(3);
  }
  var particleGateOpened = false;
  var particleGateTween = null;
  function openParticleGate(){
    if (particleGateOpened) return;
    particleGateOpened = true;
    if (window.gsap){
      var gateObj = { v: 0 };
      particleGateTween = window.gsap.to(gateObj, { v: 1, duration: 1.2, ease: "power1.out",
        onUpdate: function(){ particleGate = gateObj.v; syncParticleOpacity(); },
        onComplete: function(){ particleGate = 1; syncParticleOpacity(); } });
    } else {
      particleGate = 1;
      syncParticleOpacity();
    }
  }
  /* v29: no intro events exist any more — open the gate immediately,
     so the bursts canvas fades in with the first frame. */
  openParticleGate();
  syncParticleOpacity();

  /* ---------- scroll driver: ScrollTrigger, legacy rAF fallback ---------- */
  var hasScrollTrigger = !!(window.gsap && window.ScrollTrigger);
  if (hasScrollTrigger){
    try { window.gsap.registerPlugin(window.ScrollTrigger); }
    catch (e){ hasScrollTrigger = false; }
  }
  if (!heroScroll || !hero){
    console.error("[popbery v25] Hero scroll stage missing — scroll-zoom disabled.");
  } else if (!hasScrollTrigger){
    console.error("[popbery v25] ScrollTrigger is missing — falling back to the legacy rAF scroll loop.");
    initLegacyScroll();
  } else if (reduceMotion){
    paintHeroBg(0); /* still hero, no zoom, no colour sweep */
  } else {
    var zoomST = {
      trigger: heroScroll,
      start: "top top",
      end: "+=150%",
      pin: true,
      scrub: 0.5,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: function(self){
        heroEased = self.progress;
        /* --fade completes at 62% of the scroll, matching the 0.62
           fade tween in the timeline below */
        currentFade = Math.max(0, 1 - Math.min(1, self.progress / 0.62));
        paintHeroBg(self.progress);
        syncParticleOpacity();
      }
    };
    var zoomTl = window.gsap.timeline({ scrollTrigger: zoomST });
    /* headline zoom (CSS --zoom drives .mega scale) + headline drift
       + scroll parallax depth, linear so scroll position = zoom */
    zoomTl.fromTo(hero, {
      "--zoom": 1,
      "--scroll-p": 0,
      "--head-y": "0vh"
    }, {
      "--zoom": function(){ return window.innerWidth <= 640 ? 2.6 : 3; },
      "--scroll-p": 1,
      "--head-y": "3.5vh",
      duration: 1, ease: "none"
    }, 0);
    /* mascot slides down/out, shrinks, tilts away */
    zoomTl.fromTo(hero, {
      "--mascot-y": "0vh",
      "--mascot-scale": 1,
      "--mascot-rot": "0deg"
    }, {
      "--mascot-y": "58vh",
      "--mascot-scale": 0.76,
      "--mascot-rot": "-7deg",
      duration: 1, ease: "none"
    }, 0);
    /* hero chrome fades out early (done by 62% of the scroll) */
    zoomTl.fromTo(hero, { "--fade": 1 }, { "--fade": 0, duration: 0.62, ease: "none" }, 0);
    /* big word: scroll-linked scale 0.55 -> 1.3 with the v24 ease-out
       shape, now on its own ScrollTrigger instead of the shared loop */
    if (bigword && bigWordText){
      window.gsap.fromTo(bigWordText, { scale: 0.55 }, {
        scale: 1.3, ease: "power2.out",
        scrollTrigger: {
          trigger: bigword,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.5,
          invalidateOnRefresh: true
        }
      });
    }
    paintHeroBg(0);
  }

  /* Legacy rAF fallback: ONLY runs when ScrollTrigger failed to load.
     Same behaviour as v24 — a damped rAF loop lerps the rendered
     progress toward the scroll position and drives the same CSS vars
     (--zoom capped 1.6x/1.45x, mascot slide/fade, violet -> pink).
     Kept deliberately: the task requires a working fallback if the
     vendored ScrollTrigger is missing. */
  function initLegacyScroll(){
    if (!heroScroll || !hero) return;
    var heroVars = {};
    function setHeroVar(name, value){
      if (heroVars[name] === value) return;
      heroVars[name] = value;
      hero.style.setProperty(name, value);
    }
    function heroProgress(rect){
      var total = heroScroll.offsetHeight - window.innerHeight;
      return total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
    }
    function bigWordProgress(rect){
      var vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
    }
    function renderHero(p){
      /* ease-out: p=0.1 already gives ~21% of the zoom — felt immediately,
         then it settles into the cap instead of running away. Reduced
         motion gets a truly still hero: no zoom, drift, fade or colour
         sweep tied to scroll. */
      var eased = reduceMotion ? 0 : 1 - Math.pow(1 - p, 2.2);
      heroEased = eased;
      currentFade = Math.max(0, 1 - eased * 1.6);
      setHeroVar("--scroll-p", eased.toFixed(3));
      /* caps: 1.6x desktop / 1.45x mobile */
      var maxZoom = window.innerWidth <= 640 ? 1.45 : 1.6;
      setHeroVar("--zoom", (1 + eased * (maxZoom - 1)).toFixed(3));
      setHeroVar("--mascot-y", (eased * 58).toFixed(2) + "vh");
      setHeroVar("--mascot-scale", (1 - eased * 0.24).toFixed(3));
      setHeroVar("--mascot-rot", (eased * -7).toFixed(2) + "deg");
      setHeroVar("--head-y", (eased * 3.5).toFixed(2) + "vh");
      setHeroVar("--fade", currentFade.toFixed(3));
      /* background takes a smootherstep of the same progress, so the
         violet -> pink handoff eases in and out at both ends instead
         of changing fastest on the first scroll tick; the end colour is
         the same pink the marquee/meet bands continue from */
      paintHeroBg(eased);
      syncParticleOpacity();
    }
    var lastWordScale = -1;
    function renderBigWord(p){
      /* reduced motion: the word rests at natural size, no scroll growth */
      var eased = 1 - Math.pow(1 - p, 2);
      var scale = reduceMotion ? 1 : 0.55 + eased * 0.75;
      if (Math.abs(scale - lastWordScale) < 0.0005) return;
      lastWordScale = scale;
      if (bigWordText) bigWordText.style.transform = "scale(" + scale.toFixed(3) + ")";
    }
    /* One damped rAF loop drives both scroll-linked motions. Damping is
       time-based (tau ~95ms, the old 0.16/frame at 60Hz) so the glide
       feels identical at 60Hz and 120Hz, and the loop keeps running
       until BOTH the hero zoom and the big word have settled — the word
       no longer steps once per scroll event. Rects are read before any
       style writes, so a frame never forces a synchronous layout. */
    var heroCur = heroProgress(heroScroll.getBoundingClientRect());
    var wordCur = bigword ? bigWordProgress(bigword.getBoundingClientRect()) : 0;
    var heroRaf = null, heroLastTs = 0;
    function heroLoop(ts){
      var dt = heroLastTs ? Math.min(50, ts - heroLastTs) : 16.7;
      heroLastTs = ts;
      var heroTarget = heroProgress(heroScroll.getBoundingClientRect());
      var wordTarget = bigword ? bigWordProgress(bigword.getBoundingClientRect()) : 0;
      var alpha = reduceMotion ? 1 : 1 - Math.exp(-dt / 95);
      heroCur += (heroTarget - heroCur) * alpha;
      wordCur += (wordTarget - wordCur) * alpha;
      if (Math.abs(heroTarget - heroCur) < 0.0004) heroCur = heroTarget;
      if (Math.abs(wordTarget - wordCur) < 0.0004) wordCur = wordTarget;
      renderHero(heroCur);
      renderBigWord(wordCur);
      if (heroCur !== heroTarget || wordCur !== wordTarget){
        heroRaf = requestAnimationFrame(heroLoop);
      } else {
        heroRaf = null; heroLastTs = 0;
      }
    }
    function onScroll(){
      if (!heroRaf) heroRaf = requestAnimationFrame(heroLoop);
    }
    window.addEventListener("scroll", onScroll, { passive:true });
    window.addEventListener("resize", onScroll);
    renderHero(heroCur);
    renderBigWord(wordCur);
  }

  /* ---------- tap bursts (fg canvas only) ----------
     v29-unslop: the ambient bg layer (particle P + orbit + drifting
     debris) is deleted — decorative filler. Only the fg canvas
     remains, for tap bursts: direct feedback to a tap, not ambient
     motion. The loop runs only while bursts are alive (it stops
     itself when the last spark fades), and reduced motion gets no
     bursts at all. The pointer trail and the mouse parallax are
     deleted with the ambient layer. */
  var particleBurst = null; /* set below; mascot tap calls it */
  (function(){
    var fg = document.getElementById("particleFg");
    if (!fg || !fg.getContext || !hero) return;
    var fctx = fg.getContext("2d");
    var COLORS = ["#FF0A6B","#FF2E88","#FF7EB0","#FFD91A","#7B3FE4","#9B6BFF","#FFF6E9","#FFFFFF"];
    var W = 0, H = 0, mobile = false, sparks = [];
    var running = false, rafId = null, lastT = 0;
    function build(){
      mobile = window.innerWidth <= 640;
      W = hero.clientWidth; H = hero.clientHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.15);
      fg.width = Math.round(W * dpr); fg.height = Math.round(H * dpr);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function star(ctx, x, y, r, rot){
      ctx.beginPath();
      for (var i = 0; i < 8; i++){
        var ang = rot + i * Math.PI / 4, rad = i % 2 ? r * 0.38 : r;
        var vx = x + Math.cos(ang) * rad, vy = y + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      }
      ctx.closePath(); ctx.fill();
    }
    function drawFg(dt){
      fctx.clearRect(0, 0, W, H);
      for (var i = sparks.length - 1; i >= 0; i--){
        var s = sparks[i];
        s.life -= dt;
        if (s.life <= 0){ sparks.splice(i, 1); continue; }
        s.vy += s.grav * dt;
        s.vx *= (1 - 1.6 * dt); s.vy *= (1 - 0.6 * dt);
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
        var k = s.life / s.max;
        fctx.globalAlpha = Math.min(1, k * 1.6);
        fctx.fillStyle = s.c;
        if (s.kind === 1) star(fctx, s.x, s.y, s.s * (0.5 + k * 0.7), s.rot);
        else if (s.kind === 2){
          fctx.save(); fctx.translate(s.x, s.y); fctx.rotate(s.rot);
          fctx.beginPath(); fctx.ellipse(0, 0, s.s, s.s * 0.45, 0, 0, 6.283); fctx.fill();
          fctx.restore();
        } else {
          fctx.beginPath(); fctx.arc(s.x, s.y, s.s * (0.4 + k * 0.6), 0, 6.283); fctx.fill();
        }
      }
      fctx.globalAlpha = 1;
    }
    var fgDirty = false;
    function frame(now){
      if (!running) return;
      var dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
      lastT = now;
      if (sparks.length){ drawFg(dt); fgDirty = true; }
      else if (fgDirty){ fctx.clearRect(0, 0, W, H); fgDirty = false; }
      if (!sparks.length && !fgDirty){ running = false; rafId = null; return; }
      rafId = requestAnimationFrame(frame);
    }
    function start(){
      if (running || reduceMotion || document.hidden) return;
      running = true; lastT = performance.now();
      rafId = requestAnimationFrame(frame);
    }
    function stop(){
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }
    /* tap burst: a big pop explosion on the foreground canvas */
    particleBurst = function(x, y){
      if (reduceMotion) return;
      var n = mobile ? 85 : 150;
      for (var i = 0; i < n; i++){
        var a = Math.random() * 6.283, v = 90 + Math.random() * 340;
        sparks.push({ x: x, y: y,
          vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130,
          grav: 300, s: 2.4 + Math.random() * 5.2, kind: i % 3,
          c: COLORS[(Math.random() * COLORS.length) | 0],
          rot: Math.random() * 6.283, vr: (Math.random() - 0.5) * 9,
          life: 0.85 + Math.random() * 0.65, max: 1.5 });
      }
      if (sparks.length > 420) sparks.splice(0, sparks.length - 420);
      start();
    };
    var resizeTimer = null;
    window.addEventListener("resize", function(){
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(build, 160);
    });
    build();
    document.addEventListener("visibilitychange", function(){
      if (document.hidden) stop();
    });
  })();

  /* ---------- pop burst ---------- */
  var pops = 0;
  var popCount = document.getElementById("popCount");
  var playPopCount = document.getElementById("playPopCount");
  function pulseEl(el){
    if (!el || reduceMotion || !el.animate) return;
    el.animate([
      { transform:"scale(1)" },
      { transform:"scale(1.55) rotate(-6deg)", offset:.45 },
      { transform:"scale(1)" }
    ], { duration:380, easing:"cubic-bezier(.22,1,.36,1)" });
  }
  function updatePopCounts(){
    if (popCount){ popCount.textContent = pops; pulseEl(popCount); }
    if (playPopCount){ playPopCount.textContent = pops; pulseEl(playPopCount); }
  }
  var burstColors = ["#FF0A6B","#FFD91A","#7B3FE4","#2ED3A6","#FF7EB0","#FFFDF7"];
  function burst(container, cx, cy, n){
    if (!container || reduceMotion) return;
    for (var i = 0; i < n; i++){
      var bit = document.createElement("span");
      bit.className = "burst-bit";
      var size = 9 + Math.random() * 17;
      bit.style.width = size + "px";
      bit.style.height = size + "px";
      bit.style.left = cx + "px";
      bit.style.top = cy + "px";
      bit.style.background = burstColors[i % burstColors.length];
      bit.style.border = "2.5px solid #14100F";
      if (i % 3 === 1) bit.style.borderRadius = "3px";       /* confetti squares */
      if (i % 3 === 2) bit.style.borderRadius = "50% 4px 50% 4px"; /* petals */
      container.appendChild(bit);
      var ang = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      var dist = 85 + Math.random() * 165;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist - 55;
      var spin = (Math.random() * 540 - 270).toFixed(0);
      bit.animate([
        { transform:"translate(-50%,-50%) rotate(0deg) scale(1)", opacity:1 },
        { transform:"translate(calc(-50% + " + (dx*.72).toFixed(1) + "px), calc(-50% + " + (dy - 34).toFixed(1) + "px)) rotate(" + (spin*.7) + "deg) scale(1.05)", opacity:1, offset:.55 },
        { transform:"translate(calc(-50% + " + dx.toFixed(1) + "px), calc(-50% + " + (dy + 46).toFixed(1) + "px)) rotate(" + spin + "deg) scale(.35)", opacity:0 }
      ], { duration: 780 + Math.random() * 420, easing:"cubic-bezier(.2,.8,.3,1)" }).onfinish = (function(el){ return function(){ el.remove(); }; })(bit);
    }
  }
  /* WAAPI squash: overrides the idle wave-bob briefly, then the idle
     animation resumes on its own (a class swap used to kill it) */
  function squash(img){
    if (!img || reduceMotion || !img.animate) return;
    img.animate([
      { transform:"translateY(0) scale(1,1)" },
      { transform:"translateY(7px) scale(1.16,.8)", offset:.32 },
      { transform:"translateY(-15px) scale(.93,1.1)", offset:.62 },
      { transform:"translateY(0) scale(1,1)" }
    ], { duration:520, easing:"cubic-bezier(.22,1,.36,1)" });
  }

  var mascotImg = document.getElementById("mascotImg");
  var mascotBtn = document.getElementById("mascotBtn");
  if (mascotBtn) mascotBtn.addEventListener("click", function(){
    if (!stage || !hero) return;
    pops++;
    updatePopCounts();
    if (window.__popberyPop) window.__popberyPop();
    squash(mascotImg);
    var rect = stage.getBoundingClientRect();
    var hRect = hero.getBoundingClientRect();
    burst(hero, rect.left - hRect.left + rect.width/2, rect.top - hRect.top + rect.height/2, 20);
    if (particleBurst) particleBurst(rect.left - hRect.left + rect.width/2, rect.top - hRect.top + rect.height/2);
  });

  /* ---------- colour picker (brand-colour demo) ----------
     v27: the picker is a brand-colour demo.
     Labels come from the markup's data-name/data-desc attributes
     (index.html owns them); this code only swaps the preview colours
     and text. If the Structure Agent removes the picker markup, the
     whole block below is skipped — no errors, no dead handlers. */
  var disc = document.getElementById("previewDisc");
  var pName = document.getElementById("previewName");
  var pDesc = document.getElementById("previewDesc");
  var pImg = document.getElementById("previewImg");
  var colourPickerOn = !!(disc && pName && pDesc && pImg);
  var previewStage = disc ? disc.parentElement : null;
  var colours = document.querySelectorAll(".colour");
  var colourToken = 0;
  var colourAnims = [];   /* tracked so a rapid re-tap replaces, never stacks */
  function colourAnimate(el, frames, opts){
    var a = el.animate(frames, opts);
    colourAnims.push(a);
    return a;
  }
  /* v28: the dead v25 "Lemon Zing" data fix is deleted — the markup
     was renamed to "Lemon Yellow" in v27, so the lookup never
     matched anything. The markup's data attributes are correct
     as shipped; no JS correction is needed. */
  if (colourPickerOn){
  colours.forEach(function(btn){
    btn.addEventListener("click", function(){
      var already = btn.getAttribute("aria-pressed") === "true";
      colours.forEach(function(b){ b.setAttribute("aria-pressed","false"); });
      btn.setAttribute("aria-pressed","true");
      /* Outer disc + contrasting inner disc + contrasting mascot outline
         + soft mascot tint; the inner disc is never pink, so the mascot
         never sits pink-on-pink. All four registered @property colours
         cross-fade together over .65s (CSS), and the name/description
         fade below runs on the same clock, so nothing jumps instantly. */
      disc.style.setProperty("--disc", btn.getAttribute("data-disc"));
      disc.style.setProperty("--inner", btn.getAttribute("data-inner"));
      disc.style.setProperty("--outline", btn.getAttribute("data-outline"));
      disc.style.setProperty("--tint", btn.getAttribute("data-tint"));
      var name = btn.getAttribute("data-name");
      var desc = btn.getAttribute("data-desc");
      if (reduceMotion || !pName.animate){
        pName.textContent = name;
        pDesc.textContent = desc;
        return;
      }
      colourAnims.forEach(function(a){ a.cancel(); });
      colourAnims = [];
      var token = ++colourToken;
      /* gentle anticipation + settle on the same .65s clock as the
         colour cross-fade: a small squash, a lift, a soft landing —
         enough life without masking the fade itself */
      colourAnimate(disc, [
        { transform:"scale(1)", easing:"cubic-bezier(.55,0,.85,.36)" },
        { transform:"scale(.985)", offset:.18, easing:"cubic-bezier(.22,1,.36,1)" },
        { transform:"scale(1.012)", offset:.62, easing:"cubic-bezier(.22,1,.36,1)" },
        { transform:"scale(1)" }
      ], { duration:650 });
      colourAnimate(pImg, [
        { transform:"translateY(0) rotate(0deg) scale(1,1)", easing:"cubic-bezier(.55,0,.85,.36)" },
        { transform:"translateY(5px) rotate(1.5deg) scale(1.05,.94)", offset:.18, easing:"cubic-bezier(.22,1,.36,1)" },
        { transform:"translateY(-10px) rotate(-2deg) scale(.97,1.03)", offset:.58, easing:"cubic-bezier(.55,0,.85,.36)" },
        { transform:"translateY(2px) rotate(.8deg) scale(1.02,.98)", offset:.82, easing:"cubic-bezier(.22,1,.36,1)" },
        { transform:"translateY(0) rotate(0deg) scale(1,1)" }
      ], { duration:650 });
      /* particles leave on the release, not on the squash */
      setTimeout(function(){
        if (token !== colourToken) return;
        burst(previewStage, previewStage.offsetWidth/2, previewStage.offsetHeight/2, 10);
      }, 170);
      /* same colour already showing: settle + burst, no text fade
         (if a previous fade was interrupted mid-swap, fall through
         so the text still lands on this colour) */
      if (already && pName.textContent === name) return;
      /* text cross-fade on the colour clock: out over the first
         ~280ms, swap at the midpoint, back in with the same ease-out
         the colours settle with */
      [pName, pDesc].forEach(function(el, i){
        colourAnimate(el, [
          { opacity:(i ? .88 : 1), transform:"translateY(0)" },
          { opacity:0, transform:"translateY(" + (i ? 8 : -8) + "px)" }
        ], { duration:280, easing:"cubic-bezier(.55,0,.85,.36)", fill:"forwards" });
      });
      setTimeout(function(){
        if (token !== colourToken) return;
        pName.textContent = name;
        pDesc.textContent = desc;
        [pName, pDesc].forEach(function(el, i){
          colourAnimate(el, [
            { opacity:0, transform:"translateY(" + (i ? -8 : 8) + "px)" },
            { opacity:(i ? .88 : 1), transform:"translateY(0)" }
          ], { duration:360, delay:i * 40, easing:"cubic-bezier(.22,1,.36,1)", fill:"forwards" });
        });
      }, 290);
    });
  });
  }

  /* ---------- mascot play strip ---------- */
  var playMascot = document.getElementById("playMascot");
  var playStrip = document.getElementById("play");
  var status = document.getElementById("playStatus");
  var turbo = false;

  /* v29-unslop: the ring driver is deleted with the ring spin.
     The play ring + dashed orbit are static now (looping rotation
     with no reason); turbo still changes the strip's colours, shows
     the badge and fires a burst at the mascot. */

  /* status text swaps instantly for assistive tech, then fades in
     visually; a rapid second press replaces the fade, never stacks */
  var statusAnim = null;
  function setStatus(text){
    if (!status) return;
    status.textContent = text;
    if (reduceMotion || !status.animate) return;
    if (statusAnim) statusAnim.cancel();
    statusAnim = status.animate([
      { transform:"translateY(7px) scale(.985)", opacity:0 },
      { transform:"translateY(0) scale(1)", opacity:1 }
    ], { duration:380, easing:"cubic-bezier(.22,1,.36,1)" });
  }
  function burstAtPlayMascot(n){
    if (!playStrip || !playMascot) return;
    var r = playStrip.getBoundingClientRect();
    var m = playMascot.getBoundingClientRect();
    burst(playStrip, m.left - r.left + m.width/2, m.top - r.top + m.height/2, n);
  }
  /* One tracked WAAPI slot for the play mascot: a new move cancels
     the previous one instead of stacking over it, and the idle
     wave-bob is held off for the move's duration (see .play-moving)
     so the WAAPI transform is what actually renders.
     Every move shares the same grammar — anticipation squash first,
     then the action, then an ease-out landing squash with a small
     rebound before settling to rest. Per-keyframe easing: ease-in
     into the squash and the fall, ease-out on launch and landing. */
  var playAnim = null;
  function playMove(frames, duration){
    if (!playMascot) return;
    if (playAnim) playAnim.cancel();
    playMascot.classList.add("play-moving");
    var anim = playMascot.animate(frames, { duration:duration });
    playAnim = anim;
    function done(){
      if (playAnim === anim){
        playAnim = null;
        playMascot.classList.remove("play-moving");
      }
    }
    anim.onfinish = done;
    anim.oncancel = done;
    return anim;
  }
  var EASE_IN = "cubic-bezier(.55,0,.85,.36)";
  var EASE_OUT = "cubic-bezier(.22,1,.36,1)";
  /* burst/tap squash: crouch, pop up stretched, land, rebound, rest.
     Particles + pop sound fire on the release (~150ms in), not on
     the crouch, so the burst reads as caused by the squash. */
  function playSquashBurst(n, delay){
    playMove([
      { transform:"translateY(0) scale(1,1)", easing:EASE_IN },
      { transform:"translateY(7px) scale(1.15,.82)", offset:.2, easing:EASE_OUT },
      { transform:"translateY(-16px) scale(.93,1.1)", offset:.44, easing:EASE_IN },
      { transform:"translateY(3px) scale(1.08,.92)", offset:.68, easing:EASE_OUT },
      { transform:"translateY(-6px) scale(.98,1.03)", offset:.84, easing:EASE_OUT },
      { transform:"translateY(0) scale(1,1)" }
    ], 620);
    setTimeout(function(){
      burstAtPlayMascot(n);
      if (window.__popberyPop) window.__popberyPop();
    }, delay);
  }
  var playMascotBtn = document.getElementById("playMascotBtn");
  if (playMascotBtn) playMascotBtn.addEventListener("click", function(){
    pops++;
    updatePopCounts();
    if (reduceMotion){
      if (window.__popberyPop) window.__popberyPop();
    } else {
      playSquashBurst(18, 150);
    }
    setStatus("Pop! That is " + pops + (pops === 1 ? " pop" : " pops") + " so far.");
  });
  var btnSpin = document.getElementById("btnSpin");
  if (btnSpin) btnSpin.addEventListener("click", function(){
    if (reduceMotion){ setStatus("Spin skipped — reduced motion is on."); return; }
    /* anticipation: crouch + wind up against the spin, then a real
       360-degree spin with a hop, landing squash, small rebound
       past upright, and an ease-out settle */
    playMove([
      { transform:"translateY(0) rotate(0deg) scale(1,1)", easing:EASE_IN },
      { transform:"translateY(8px) rotate(-10deg) scale(1.15,.82)", offset:.14, easing:EASE_OUT },
      { transform:"translateY(-30px) rotate(130deg) scale(.96,1.05)", offset:.4, easing:"cubic-bezier(.45,0,.55,1)" },
      { transform:"translateY(-34px) rotate(250deg) scale(.96,1.05)", offset:.64, easing:EASE_IN },
      { transform:"translateY(4px) rotate(352deg) scale(1.12,.86)", offset:.83, easing:EASE_OUT },
      { transform:"translateY(-9px) rotate(363deg) scale(.97,1.04)", offset:.92, easing:EASE_OUT },
      { transform:"translateY(0) rotate(360deg) scale(1,1)" }
    ], 1150);
    setTimeout(function(){
      burstAtPlayMascot(10);
      if (window.__popberyPop) window.__popberyPop();
    }, 170);
    setStatus("Full spin — all the way around, wave and all.");
  });
  var btnBurst = document.getElementById("btnBurst");
  if (btnBurst) btnBurst.addEventListener("click", function(){
    pops++;
    updatePopCounts();
    if (reduceMotion){
      if (window.__popberyPop) window.__popberyPop();
    } else {
      playSquashBurst(28, 150);
    }
    setStatus("Pop burst! That is the Popbery hello.");
  });
  var btnRing = document.getElementById("btnRing");
  if (btnRing) btnRing.addEventListener("click", function(){
    turbo = !turbo;
    /* scoped to this strip: turn pink, TURBO badge shows, burst at
       the mascot. (v29-unslop: the ring no longer spins.) */
    if (playStrip) playStrip.classList.toggle("turbo", turbo);
    this.setAttribute("aria-pressed", turbo ? "true" : "false");
    this.textContent = turbo ? "Ring: chill" : "Ring: turbo";
    if (turbo && !reduceMotion && playStrip){
      var ringWrap = playStrip.querySelector(".play-ring-wrap");
      if (ringWrap) ringWrap.animate([
        { transform:"scale(1)" },
        { transform:"scale(1.09) rotate(2deg)", offset:.45 },
        { transform:"scale(1)" }
      ], { duration:480, easing:"cubic-bezier(.22,1,.36,1)" });
      burstAtPlayMascot(14);
    }
    setStatus(turbo
      ? (reduceMotion ? "Turbo ON — pink ring and badge, motion held for reduced motion." : "Turbo ON — pink ring, badge and a burst at Poppy.")
      : "Ring back to chill. Slow and smooth.");
  });
  var btnBounce = document.getElementById("btnBounce");
  if (btnBounce) btnBounce.addEventListener("click", function(){
    if (reduceMotion){ setStatus("Bounce skipped — reduced motion is on."); return; }
    /* big bounce: anticipation crouch, ease-out launch, ease-in
       fall, landing squash, smaller rebound bounce, soft settle */
    playMove([
      { transform:"translateY(0) scale(1,1) rotate(0deg)", easing:EASE_IN },
      { transform:"translateY(9px) scale(1.16,.8) rotate(2deg)", offset:.16, easing:EASE_OUT },
      { transform:"translateY(-68px) scale(.91,1.11) rotate(-4deg)", offset:.42, easing:EASE_IN },
      { transform:"translateY(2px) scale(1.13,.85) rotate(1deg)", offset:.64, easing:EASE_OUT },
      { transform:"translateY(-26px) scale(.96,1.05) rotate(3deg)", offset:.78, easing:EASE_IN },
      { transform:"translateY(2px) scale(1.06,.94) rotate(0deg)", offset:.9, easing:EASE_OUT },
      { transform:"translateY(0) scale(1,1) rotate(0deg)" }
    ], 1150);
    setTimeout(function(){
      if (window.__popberyPop) window.__popberyPop();
    }, 190);
    setStatus("BOING. She always lands smiling.");
  });

  /* ---------- staggered section reveals ----------
     Two observers, so nothing is ever a blank band:
       1. ARM — an element is hidden (.reveal) only while it is still
          fully below the fold, as it approaches within ~90% of a
          viewport. Content far below, already on screen (anchor jump,
          restored scroll, fast fling) or already scrolled past is
          never hidden at all.
       2. REVEAL — armed elements fade/rise as they cross into view,
          staggered by their order in the batch entering together
          (50ms apart, capped at 250ms), so a piece entering alone
          starts at once instead of waiting out its section index.
     Armed pieces flung past the viewport, or restored into view from
     the back/forward cache, are shown immediately. Classes come off
     after the transition so card hover transforms behave normally,
     and reveals still work minutes into the visit (no global timer).
     The big word is not in the list: its scroll-linked scale is its
     reveal, and an inline transform would fight the reveal's. The
     sticky colour preview reveals via its stage, so no transform
     ever sits on the sticky box itself. */
  if (!reduceMotion && "IntersectionObserver" in window){
    var revealEls = document.querySelectorAll(
      ".red .kicker,.red-word,.red-sub,.red-note," +
      ".meet .kicker,.meet h2.big,.meet .lede,.meet .fact-row,.meet-visual,.trait,.meet-equation,.legacy-mascot," +
      ".service-card,.work-card,.process-step," +
      ".brand-colours .kicker,.brand-colours h2.big,.brand-colours .colour-lede,.preview-stage,.colour," +
      ".play-ring-wrap,.play-copy,.play-controls," +
      ".why .kicker,.why h2.big,.why .lede,.why-card," +
      ".bigword p," +
      ".get .kicker,.get h2.big,.get .lede,.get-action,.get-card," +
      ".faq .kicker,.faq h2.big,.faq .lede,.faq-item," +
      ".foot-brand,.foot-nav,.foot-links-card,.foot-bottom"
    );
    var armed = new Set();
    function showNow(el){
      armed.delete(el);
      revealIo.unobserve(el);
      el.classList.remove("reveal", "in");
      el.style.removeProperty("--d");
    }
    var revealIo = new IntersectionObserver(function(entries){
      var entering = [];
      entries.forEach(function(en){
        if (en.isIntersecting) entering.push(en);
        else if (en.boundingClientRect.bottom < 0) showNow(en.target);
      });
      entering.sort(function(a, b){
        return (a.boundingClientRect.top - b.boundingClientRect.top) ||
               (a.boundingClientRect.left - b.boundingClientRect.left);
      });
      entering.forEach(function(en, i){
        var el = en.target;
        armed.delete(el);
        revealIo.unobserve(el);
        var delay = Math.min(i, 5) * 50;
        el.style.setProperty("--d", delay + "ms");
        el.classList.add("in");
        setTimeout(function(){
          el.classList.remove("reveal", "in");
          el.style.removeProperty("--d");
        }, 700 + delay);
      });
    }, { threshold: 0, rootMargin: "0px 0px -4% 0px" });
    var armIo = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        armIo.unobserve(en.target);
        /* only hide what nobody can see yet */
        if (en.boundingClientRect.top >= window.innerHeight - 2){
          armed.add(en.target);
          en.target.classList.add("reveal");
          revealIo.observe(en.target);
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px 90% 0px" });
    revealEls.forEach(function(el){ armIo.observe(el); });
    /* a fast fling can carry an armed piece clean past the viewport
       between observer frames: show it rather than leave a gap when
       scrolling back up */
    var sweepRaf = null;
    window.addEventListener("scroll", function(){
      if (!armed.size || sweepRaf) return;
      sweepRaf = requestAnimationFrame(function(){
        sweepRaf = null;
        armed.forEach(function(el){
          if (el.getBoundingClientRect().bottom < -40) showNow(el);
        });
      });
    }, { passive:true });
    window.addEventListener("pageshow", function(){
      armed.forEach(function(el){
        var r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) showNow(el);
      });
    });
  }

  /* ---------- soft background music (WebAudio, no file) ----------
     v25: music starts ONLY from the Music (#soundBtn) button — there
     is no first-tap autostart anywhere. Mascot tap / any other
     tap must never start it. The same toggle mutes music + pop
     sounds. Default off. */
  var soundBtn = document.getElementById("soundBtn");
  var actx = null, master = null, musicTimer = null, chordIdx = 0, noteIdx = 0;
  var soundOn = false;
  var CHORDS = [
    [261.63, 329.63, 392.00, 493.88],  /* Cmaj7 */
    [220.00, 261.63, 329.63, 392.00],  /* Am7   */
    [174.61, 220.00, 261.63, 329.63],  /* Fmaj7 */
    [196.00, 246.94, 293.66, 392.00]   /* G     */
  ];
  var MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.00];
  function ensureAudio(){
    if (actx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    actx = new AC();
    master = actx.createGain(); master.gain.value = 0;
    var lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400;
    master.connect(lp); lp.connect(actx.destination);
    return true;
  }
  function playChord(freqs, t){
    freqs.forEach(function(f){
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.045, t + 1.2);
      g.gain.setValueAtTime(0.045, t + 3.0);
      g.gain.linearRampToValueAtTime(0, t + 4.4);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 4.5);
    });
  }
  function playPluck(f, t){
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 1.5);
  }
  function scheduleBar(){
    if (!soundOn || !actx || document.hidden) return;
    var t = actx.currentTime + 0.05;
    playChord(CHORDS[chordIdx % CHORDS.length], t); chordIdx++;
    playPluck(MELODY[noteIdx % MELODY.length], t + 0.6); noteIdx++;
    playPluck(MELODY[noteIdx % MELODY.length], t + 2.4); noteIdx++;
  }
  function setSound(on){
    if (on && !ensureAudio()) return;
    soundOn = on;
    if (soundBtn){
      soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
      soundBtn.setAttribute("aria-label", on ? "Mute background music" : "Turn background music on");
    }
    var soundState = document.getElementById("soundState");
    if (soundState) soundState.textContent = on ? "on" : "off";
    if (!actx) return;
    if (on){
      if (actx.resume) { var rp = actx.resume(); if (rp && rp.catch) rp.catch(function(){}); }
      master.gain.cancelScheduledValues(actx.currentTime);
      master.gain.setValueAtTime(master.gain.value, actx.currentTime);
      master.gain.linearRampToValueAtTime(0.9, actx.currentTime + 1.2);
      scheduleBar();
      if (musicTimer) clearInterval(musicTimer);
      musicTimer = setInterval(scheduleBar, 4000);
    } else {
      master.gain.cancelScheduledValues(actx.currentTime);
      master.gain.setValueAtTime(master.gain.value, actx.currentTime);
      master.gain.linearRampToValueAtTime(0, actx.currentTime + 0.5);
      if (musicTimer){ clearInterval(musicTimer); musicTimer = null; }
    }
  }
  window.__popberyPop = function(){
    if (!soundOn || !actx) return;
    var t = actx.currentTime;
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(620, t);
    o.frequency.exponentialRampToValueAtTime(190, t + 0.12);
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.15);
  };
  if (soundBtn) soundBtn.addEventListener("click", function(){
    setSound(!soundOn);
  });
  document.addEventListener("visibilitychange", function(){
    if (!actx) return;
    if (document.hidden){ if (actx.suspend) actx.suspend(); }
    else if (soundOn && actx.resume){ var rp2 = actx.resume(); if (rp2 && rp2.catch) rp2.catch(function(){}); }
  });
  /* (v25: no first-tap autostart — see the header of this section.) */

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var mobileMenu = document.getElementById("mobileMenu");
  var topbar = document.getElementById("topbar");
  function setMenu(open){
    if (!mobileMenu || !menuBtn) return;
    mobileMenu.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  function menuIsOpen(){ return !!(mobileMenu && mobileMenu.classList.contains("open")); }
  if (menuBtn) menuBtn.addEventListener("click", function(){ setMenu(!menuIsOpen()); });
  if (mobileMenu) mobileMenu.querySelectorAll("a").forEach(function(link){
    link.addEventListener("click", function(){ setMenu(false); });
  });
  document.addEventListener("click", function(e){
    if (menuIsOpen() && topbar && !topbar.contains(e.target) && mobileMenu && !mobileMenu.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape" && menuIsOpen()){ setMenu(false); if (menuBtn) menuBtn.focus(); }
  });
  window.addEventListener("resize", function(){
    if (window.innerWidth > 920 && menuIsOpen()) setMenu(false);
  });

  /* ---------- nav active link (scrollspy) ---------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  function setActiveNav(key){
    navLinks.forEach(function(link){
      var isActive = link.getAttribute("data-nav") === key;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
  /* v28 comparison: ONE scrollspy observer over every section, nav
     and nav-less alike. It remembers which sections currently cross
     the middle band and activates the LOWEST one in document order —
     so at a boundary the incoming section wins (ABOUT no longer
     stays lit over Red/Services), and a nav-less section in the band
     (Red, Brand colours, Play, Why, Bigword) clears the active link.
     When nothing crosses the band (fast fling gap) the current link
     is kept instead of flickering. */
  if ("IntersectionObserver" in window){
    var spyOrder = ["top","red","about","services","work","process","brand-colours","play","why","bigword","contact"];
    var spyState = {};
    var spyAll = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ spyState[en.target.id] = en.isIntersecting; });
      var activeKey = undefined;
      for (var i = spyOrder.length - 1; i >= 0; i--){
        if (!spyState[spyOrder[i]]) continue;
        var link = document.querySelector('[data-nav][href="#' + spyOrder[i] + '"]');
        activeKey = link ? link.getAttribute("data-nav") : null;
        break;
      }
      if (activeKey === undefined) return; /* nothing in band: keep current */
      setActiveNav(activeKey);
    }, { rootMargin: "-30% 0px -60% 0px" });
    spyOrder.forEach(function(id){
      var el = document.getElementById(id);
      if (el) spyAll.observe(el);
    });
  }

  /* ---------- pause off-screen CSS animations ----------
     Scopes carrying infinite animations (hero layers, marquee, meet
     stickers/blob, colour preview float, play mascot, footer mascot)
     get .anim-off while off-screen, so unseen motion costs nothing.
     rootMargin resumes them just before they scroll back in. */
  if (!reduceMotion && "IntersectionObserver" in window){
    var animScopes = document.querySelectorAll(
      ".hero,.marquee,.red,.meet,.brand-colours,.play-strip,footer");
    var animIo = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        en.target.classList.toggle("anim-off", !en.isIntersecting);
      });
    }, { rootMargin: "80px 0px" });
    animScopes.forEach(function(el){ animIo.observe(el); });
  }

  /* ---------- footer back to top ---------- */
  var btnTop = document.getElementById("btnTop");
  if (btnTop) btnTop.addEventListener("click", function(){
    window.scrollTo({ top:0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- contact form (v28, front-end only) ----------
     No endpoint, nothing is sent anywhere. Submit only reveals
     the on-page confirmation below the form. The form goes live
     once the agency confirms its email. */
  var contactForm = document.getElementById("contactForm");
  var contactConfirm = document.getElementById("contactConfirm");
  if (contactForm && contactConfirm){
    contactForm.addEventListener("submit", function(ev){
      ev.preventDefault();
      contactConfirm.hidden = false;
      contactConfirm.focus();
      contactConfirm.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    });
  }
})();
