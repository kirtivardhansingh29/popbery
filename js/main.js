(function(){
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  /* ---------- headline (v25) ----------
     The headline is plain text now (<h1 id="megaHeadline">I'M POPPY!</h1>,
     no per-letter spans). The v24 letter machinery — staggered
     entrance, infinite idle wave, pointer lift/tilt on individual
     letters — is DELETED, not disabled: Flying Papers' headline
     never dances per-letter, and neither does this one. */

  /* ---------- hero scroll: SCENE CHANGE (v30, ScrollTrigger) ----------
     The scroll is a scene change, not a zoom-and-stay: a scrubbed
     ScrollTrigger on the SAME persistent #megaHeadline element from
     load (plain text, no per-letter spans): trigger '.hero-scroll',
     start 'top top', end '+=150%', pin true, scrub 0.5. Scrub means
     scrolling back REVERSES the scene change — that is the re-scroll
     behaviour; there are no one-way animations.
     The headline scales to ~3x desktop (2.6x mobile) ONLY as its
     exit motion: it scales up AS it slides up out of the frame
     (--head-y -80vh at full scroll, past the top edge at every
     viewport) and fades with the rest of the first-frame cast
     (--fade, done by 62% of the scroll). The mascot (#heroMascot)
     slides down/out and fades too. The bleed line does NOT fade
     with them: it is the phrase cycle (gap fix, 11 Dec) — as the
     headline exits up, the bleed rises up through the frame
     (--bleed-y 0 -> -95vh), so the transition never goes blank.
     The hero background sweeps dusty grey #8e90c6 -> RED #E5232E — the red
     section's own colour — so that when the pin ends, the (now
     solid red, empty) hero hands off seamlessly to the red section
     arriving as a new scene. The v29 pink sweep is gone: pink was
     the old zoom/crop behaviour, red is the scene change.
     Reduced motion: no scene change at all, the hero rests at
     natural size.
     If ScrollTrigger is missing (vendored file failed to load), the
     old hand-rolled rAF loop runs instead — see initLegacyScroll()
     below. That is the ONLY place the rAF loop lives. */
  var heroScroll = document.querySelector(".hero-scroll");
  var hero = document.getElementById("hero");
  var lav = [142,144,198], red = [229,35,46]; /* dusty grey #8e90c6 -> red #E5232E */
  var heroEased = 0; /* scroll progress 0..1 */
  var currentFade = 1; /* --fade value the hero currently carries */
  var lastBg = "";
  /* background: smootherstep of scroll progress, dusty grey -> red.
     v29: no intro owns the hero any more (js/intro.js deleted), so
     there is no intro-running guard here — scroll progress owns the
     background from the first paint. */
  function paintHeroBg(p){
    if (!hero) return;
    var bgP = p * p * (3 - 2 * p);
    var bg = "rgb(" +
      Math.round(lav[0] + (red[0]-lav[0]) * bgP) + "," +
      Math.round(lav[1] + (red[1]-lav[1]) * bgP) + "," +
      Math.round(lav[2] + (red[2]-lav[2]) * bgP) + ")";
    if (bg !== lastBg){ lastBg = bg; hero.style.background = bg; }
  }
  /* scheme flip mid-visit: re-derive the dusty end and repaint.
     v30: the hero stage stays FP dusty grey #8e90c6 in both schemes. */
  var schemeMq = window.matchMedia("(prefers-color-scheme: dark)");
  function onScheme(){
    lav = [142,144,198];
    lastBg = "";
    paintHeroBg(heroEased);
  }
  if (schemeMq.addEventListener) schemeMq.addEventListener("change", onScheme);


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
      }
    };
    var zoomTl = window.gsap.timeline({ scrollTrigger: zoomST });
    /* headline zoom (CSS --zoom drives .mega scale) + headline EXIT
       up out of the frame, linear so scroll position = zoom. The
       zoom is the exit motion only: it scales up as --head-y carries
       it past the top edge (-80vh clears the scaled headline at
       every viewport — see styles.css). */
    zoomTl.fromTo(hero, {
      "--zoom": 1,
      "--scroll-p": 0,
      "--head-y": "0vh"
    }, {
      "--zoom": function(){ return window.innerWidth <= 640 ? 2.6 : 3; },
      "--scroll-p": 1,
      "--head-y": "-80vh",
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
    /* the headline + mascot fade out early (done by 62% of the
       scroll): they read --fade. The bleed line does NOT fade with
       them — it is the phrase cycle (gap fix, 11 Dec): as the
       headline exits up, the bleed rises up through the frame
       (--bleed-y 0 -> -95vh, starting at 15% of the pin so it
       first rests cropped at the bottom, then travels up and out
       the top), so the frame is never empty red. It exits by
       position only — --bleed-fade stays 1 — so at the end of the
       pin its bottom ~70px is still in-frame at the top edge, and
       the red section arriving takes over from there. */
    zoomTl.fromTo(hero, { "--fade": 1 }, { "--fade": 0, duration: 0.62, ease: "none" }, 0);
    zoomTl.fromTo(hero, { "--bleed-y": "0vh" }, { "--bleed-y": "-95vh", duration: 0.85, ease: "none" }, 0.15);
    paintHeroBg(0);
  }

  /* Legacy rAF fallback: ONLY runs when ScrollTrigger failed to load.
     Same behaviour as v24 — a damped rAF loop lerps the rendered
     progress toward the scroll position and drives the same CSS vars
     (--zoom capped 1.6x/1.45x, headline exit up, mascot slide/fade,
     dusty grey -> red). Kept deliberately: the task requires a
     working fallback if the vendored ScrollTrigger is missing. */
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
      /* headline exits up out of the frame (-80vh clears it at every
         viewport, same as the ScrollTrigger timeline) */
      setHeroVar("--head-y", (eased * -80).toFixed(2) + "vh");
      setHeroVar("--fade", currentFade.toFixed(3));
      /* phrase cycle (gap fix, 11 Dec): the bleed line rests cropped
         at the bottom until 15% of the scroll, then rises -95vh
         through the frame and out the top, so the frame never goes
         empty red. It exits by position only — no fade. */
      var bleedP = eased <= 0.15 ? 0 : (eased - 0.15) / 0.85;
      setHeroVar("--bleed-y", (-95 * bleedP).toFixed(2) + "vh");
      /* background takes a smootherstep of the same progress, so the
         dusty-grey -> red handoff eases in and out at both ends instead
         of changing fastest on the first scroll tick; the end colour is
         the same red the red band continues from */
      paintHeroBg(eased);
    }
    /* One damped rAF loop drives the scroll-linked hero motion. Damping is
       time-based (tau ~95ms, the old 0.16/frame at 60Hz) so the glide
       feels identical at 60Hz and 120Hz, and the loop keeps running
       until the hero zoom has settled. Rects are read before any
       style writes, so a frame never forces a synchronous layout. */
    var heroCur = heroProgress(heroScroll.getBoundingClientRect());
    var heroRaf = null, heroLastTs = 0;
    function heroLoop(ts){
      var dt = heroLastTs ? Math.min(50, ts - heroLastTs) : 16.7;
      heroLastTs = ts;
      var heroTarget = heroProgress(heroScroll.getBoundingClientRect());
      var alpha = reduceMotion ? 1 : 1 - Math.exp(-dt / 95);
      heroCur += (heroTarget - heroCur) * alpha;
      if (Math.abs(heroTarget - heroCur) < 0.0004) heroCur = heroTarget;
      renderHero(heroCur);
      if (heroCur !== heroTarget){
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
  }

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
     Only the red section is in the list now (v30: the page is hero
     + red; every other section is deleted). */
  if (!reduceMotion && "IntersectionObserver" in window){
    var revealEls = document.querySelectorAll(
      ".red .kicker,.red-word,.red-sub,.red-pills,.red-note"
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

  /* ---------- pill nav menu (v30) ----------
     MENU opens a small panel with the only two destinations left
     on the page (Top, The characters). No links to removed
     sections. Closes on link click, outside click, or Escape. */
  var menuBtn = document.getElementById("menuBtn");
  var pillMenuEl = document.getElementById("pillMenu");
  var pillNavEl = document.getElementById("pillNav");
  function setMenu(open){
    if (!pillMenuEl || !menuBtn) return;
    pillMenuEl.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  function menuIsOpen(){ return !!(pillMenuEl && pillMenuEl.classList.contains("open")); }
  if (menuBtn) menuBtn.addEventListener("click", function(){ setMenu(!menuIsOpen()); });
  if (pillMenuEl) pillMenuEl.querySelectorAll("a").forEach(function(link){
    link.addEventListener("click", function(){ setMenu(false); });
  });
  document.addEventListener("click", function(e){
    if (menuIsOpen() && pillNavEl && !pillNavEl.contains(e.target) && pillMenuEl && !pillMenuEl.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape" && menuIsOpen()){ setMenu(false); if (menuBtn) menuBtn.focus(); }
  });

  /* ---------- "Top" links: scroll to the very top, numerically ----------
     The pill wordmark and the menu's Top item both point at #top.
     A plain anchor jump to #top is unreliable while the hero is
     ScrollTrigger-pinned: the pinned trigger is position:fixed, so
     the browser's smooth anchor scroll strands part-way down the pin
     (measured: scrollY 1350 at 1440px, 1266 at 390px, 1200 at 360px
     — 1.25x the trigger height — and it stays there, never reaching
     0). Intercept and scroll to a numeric 0 instead: a numeric
     target has no element rect to confuse, and it reaches 0 in
     ~750ms (measured). The #red link needs no intercept: the red
     section is never pinned, and the plain anchor lands on it
     exactly (red top 88px = scroll-margin-top). */
  /* ---------- service pills: scroll to the lane, highlight the character ----------
     Gap fix (11 Dec): the four pills were press-only buttons. Each
     pill now scrolls to the walking lane and highlights its matching
     character — pill order = walker order in lane 1: Branding →
     Poppy, Social Media → The Original, Campaigns → The Mark,
     Content → The Lips Mark. No invented copy, no links, no
     navigation to deleted anchors. The highlight is the walker's
     name tag turning flat yellow (.character.hl, CSS) and the pill
     reading pressed (aria-pressed); both clear after 3s or on the
     next pill click. */
  var redPills = Array.prototype.slice.call(document.querySelectorAll(".red-pill"));
  var laneWalkers = Array.prototype.slice.call(document.querySelectorAll(".characters:not(.return) .character"));
  var pillTimer = null;
  function clearPillHighlight(){
    if (pillTimer){ clearTimeout(pillTimer); pillTimer = null; }
    laneWalkers.forEach(function(w){ w.classList.remove("hl"); });
    redPills.forEach(function(p){ p.setAttribute("aria-pressed", "false"); });
  }
  redPills.forEach(function(pill, i){
    pill.setAttribute("aria-pressed", "false");
    pill.addEventListener("click", function(){
      clearPillHighlight();
      var walker = laneWalkers[i];
      if (!walker) return;
      walker.classList.add("hl");
      pill.setAttribute("aria-pressed", "true");
      walker.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center", inline: "nearest" });
      pillTimer = setTimeout(clearPillHighlight, 3000);
    });
  });

  document.querySelectorAll('a[href="#top"]').forEach(function(link){
    link.addEventListener("click", function(e){
      e.preventDefault();
      setMenu(false);
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ---------- pause off-screen CSS animations ----------
     Scopes carrying infinite animations (hero mascot life, red
     walking lanes) get .anim-off while off-screen, so unseen motion
     costs nothing.
     rootMargin resumes them just before they scroll back in. */
  if (!reduceMotion && "IntersectionObserver" in window){
    var animScopes = document.querySelectorAll(
      ".hero,.red,.walk-strip,.types");
    var animIo = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        en.target.classList.toggle("anim-off", !en.isIntersecting);
      });
    }, { rootMargin: "80px 0px" });
    animScopes.forEach(function(el){ animIo.observe(el); });
  }

})();
