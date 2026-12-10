/* SM.deck — stage scaling, loading, navigation and slide transitions.
   A slide registers { el, video, water, gauge, brand, shade, init(ctx), build(tl, ctx) }.
   build() receives a fresh paused timeline whose time = seconds since the slide started
   (and, for footage slides, = video time: the timeline is kept in sync with the clip). */
window.SM = window.SM || {};
(function () {
  const slides = [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = -1, tl = null, activeVideo = null, touched = false, hintTimer = 0, idleTimer = 0, wheelLock = 0;

  /* ── helpers shared by slides ── */
  SM.split = function (el, mode) {
    // wraps words (and optionally chars) in inline-block spans, keeping spaces
    const text = el.textContent;
    el.textContent = '';
    text.split(/(\s+)/).forEach(part => {
      if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(part)); return; }
      const w = document.createElement('span'); w.className = 'w'; w.style.display = 'inline-block';
      if (mode === 'chars') {
        for (const c of part) { const ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c; w.appendChild(ch); }
      } else w.textContent = part;
      el.appendChild(w);
    });
    return el;
  };

  // counts a number into el.textContent between 'at' and 'at + dur'
  SM.count = function (tl, el, to, at, dur, decimals) {
    const o = { v: 0 };
    const fmt = v => v.toFixed(decimals || 0);
    tl.set(el, { textContent: fmt(0) }, 0);
    tl.to(o, { v: to, duration: dur, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(o.v); } }, at);
    return o;
  };

  // Plus Jakarta Sans 800 draws "." and "," very wide: pull them in optically
  SM.tightPunct = function (root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (/[.,]/.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const frag = document.createDocumentFragment();
      n.nodeValue.split(/([.,])/).forEach(part => {
        if (!part) return;
        if (part === '.' || part === ',') { const s = document.createElement('span'); s.className = 'p'; s.textContent = part; frag.appendChild(s); }
        else frag.appendChild(document.createTextNode(part));
      });
      n.parentNode.replaceChild(frag, n);
    });
  };

  SM.register = function (def) { slides.push(def); };

  /* ── stage ── */
  const stage = $('#stage');
  let wasPortrait = null;
  function fit() {
    const portrait = innerWidth / innerHeight < .9;
    document.documentElement.classList.toggle('portrait', portrait);
    // rotating the phone changes the layout: recompose the current slide
    if (wasPortrait !== null && wasPortrait !== portrait && cur >= 0) setTimeout(() => go(cur, { force: true, instant: true }), 50);
    wasPortrait = portrait;
    const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
    const s = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }

  /* ── chrome ── */
  const stepBtns = $$('#steps button');
  const pillbg = document.createElement('i'); pillbg.className = 'pillbg'; $('#steps').prepend(pillbg);
  function chrome(i, def, instant) {
    stepBtns.forEach((b, k) => b.classList.toggle('on', k === i));
    const b = stepBtns[i];
    gsap.to(pillbg, { left: b.offsetLeft, width: b.offsetWidth, duration: instant ? 0 : .8, ease: 'expo.out' });
    gsap.to('#gaugeDot', { top: (def.gauge || 0) * 420, duration: instant ? 0 : 1.6, ease: 'power3.inOut' });
    gsap.to('#brandMini', { autoAlpha: def.brand ? 1 : 0, x: def.brand ? 0 : -10, duration: .9, ease: 'power3.out', delay: def.brand ? .5 : 0 });
  }

  /* ── footage ── */
  function videoEl(id) { return id ? document.getElementById('v-' + id) : null; }
  function ready(v) {
    return new Promise(res => {
      if (!v || v.readyState >= 3) return res();
      const t = setTimeout(res, 1500);
      v.addEventListener('canplay', () => { clearTimeout(t); res(); }, { once: true });
    });
  }
  function crossfade(nextV) {
    $$('.clip').forEach(v => {
      gsap.killTweensOf(v);
      if (v === nextV) return;
      if (+getComputedStyle(v).opacity > 0) gsap.to(v, { opacity: 0, duration: 1.2, ease: 'power2.inOut', onComplete: () => { if (v !== activeVideo) v.pause(); } });
      else v.pause();
    });
  }

  // keep the choreography locked to the clip while the clip plays
  gsap.ticker.add(() => {
    if (reduced || !tl || !activeVideo || activeVideo.paused || activeVideo.ended) return;
    const vt = activeVideo.currentTime;
    if (vt < activeVideo.duration - .05 && Math.abs(tl.time() - vt) > .12) tl.time(vt);
  });

  // autoplay can be refused (iOS low power, strict policies): retry on the first gesture
  function playOrWait(v) {
    const p = v.play();
    if (!p || !p.catch) return;
    p.catch(() => {
      const retry = () => { if (v === activeVideo) v.play().catch(() => {}); };
      addEventListener('pointerdown', retry, { once: true });
      addEventListener('keydown', retry, { once: true });
    });
  }

  /* ── navigation ── */
  let started = false, pending = null;
  async function go(i, opts = {}) {
    if (!started) { pending = i; return; } // navigation during loading waits for the deck
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur && !opts.force) return;
    const prev = slides[cur], def = slides[i];
    const goingBack = i < cur;
    cur = i;
    try { if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1)); } catch (e) { /* file:// on some browsers */ }

    if (tl) { tl.pause(); }
    gsap.killTweensOf([def.el, SM.water.state, '#shade']);

    // only the incoming and outgoing slides may be visible
    slides.forEach(s => { if (s !== def && s !== prev) { gsap.killTweensOf(s.el); gsap.set(s.el, { autoAlpha: 0 }); } });

    // outgoing content lifts away (or sinks when going back)
    if (prev && prev !== def) {
      gsap.killTweensOf(prev.el);
      gsap.to(prev.el, { autoAlpha: 0, y: goingBack ? 40 : -40, filter: 'blur(10px)', duration: .7, ease: 'power2.in' });
    }

    chrome(i, def, opts.instant);

    // water + shade move like a camera
    gsap.to(SM.water.state, Object.assign({ duration: opts.instant ? 0 : 1.6, ease: 'power2.inOut' }, def.water));
    const shade = $('#shade');
    gsap.to(shade, { opacity: def.shade ? 1 : 0, duration: 1.2, ease: 'power2.inOut', onStart: () => { if (def.shade) shade.style.background = def.shade; } });

    // footage
    const v = videoEl(def.video);
    crossfade(v);
    activeVideo = v;
    if (v) {
      v.pause();
      try { v.currentTime = 0; } catch (e) { /* not seekable yet */ }
      gsap.to(v, { opacity: 1, duration: prev ? 1.2 : .01, ease: 'power2.inOut' });
    }

    // fresh choreography
    if (tl) tl.kill();
    if (def.gctx) def.gctx.revert(); // re-entry starts from the pristine slide, exactly like the first time
    tl = gsap.timeline({ paused: true });
    def.gctx = gsap.context(() => def.build(tl, def.ctx));

    const delay = prev && prev !== def ? .55 : 0;
    gsap.fromTo(def.el, { autoAlpha: 0, y: goingBack ? -30 : 30, filter: 'blur(8px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .9, delay, ease: 'expo.out', clearProps: 'filter' });

    const myTl = tl;
    await Promise.all([ready(v), new Promise(r => setTimeout(r, delay * 1000))]);
    if (myTl !== tl) return; // user moved on while we waited
    if (v) { v.currentTime = 0; playOrWait(v); }
    // reduced motion: jump straight to the composed resting state (videos still play)
    if (reduced) tl.play(def.restAt || 15); else tl.play(0);
    scheduleHint();
  }

  const next = () => go(cur + 1);
  const prev = () => go(cur - 1);
  const replay = () => go(cur, { force: true });

  /* ── input ── */
  function interacted() { touched = true; gsap.to('#hint', { autoAlpha: 0, duration: .4 }); clearTimeout(hintTimer); }
  function scheduleHint() {
    clearTimeout(hintTimer);
    if (touched || cur !== 0) return;
    hintTimer = setTimeout(() => { if (!touched && cur === 0) gsap.to('#hint', { autoAlpha: 1, duration: 1.2 }); }, 26000);
  }
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {});
  }
  function bindInput() {
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if ((k === 'Enter' || k === ' ') && e.target.closest && e.target.closest('button')) return; // let focused buttons work
      if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(k)) { e.preventDefault(); interacted(); next(); }
      else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { e.preventDefault(); interacted(); prev(); }
      else if (k === 'Home') go(0); else if (k === 'End') go(slides.length - 1);
      else if (k === 'f' || k === 'F') fullscreen();
      else if (k === 'r' || k === 'R') replay();
      else if (/^[1-9]$/.test(k) && +k <= slides.length) { interacted(); go(+k - 1); }
    });
    stepBtns.forEach((b, k) => b.addEventListener('click', e => { e.stopPropagation(); interacted(); go(k); }));
    let tx = 0, ty = 0, tt = 0;
    addEventListener('touchstart', e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; tt = Date.now(); }, { passive: true });
    addEventListener('touchend', e => {
      if (e.target.closest && e.target.closest('button')) return; // the button's own click handles it
      if (e.cancelable) e.preventDefault(); // no synthetic click afterwards (no double advance)
      const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
      interacted();
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
      else if (Math.abs(dy) > 60) dy < 0 ? next() : prev();
      else if (Date.now() - tt < 350) next();
    }, { passive: false });
    addEventListener('click', e => { if (e.pointerType === 'touch' || e.target.closest('button')) return; interacted(); next(); });
    addEventListener('wheel', e => {
      if (Date.now() < wheelLock || Math.abs(e.deltaY) < 30) return;
      wheelLock = Date.now() + 1100; interacted(); e.deltaY > 0 ? next() : prev();
    }, { passive: true });
    addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n >= 1 && n <= slides.length) go(n - 1); });
    const wake = () => { document.body.classList.remove('idle'); clearTimeout(idleTimer); idleTimer = setTimeout(() => document.body.classList.add('idle'), 2500); };
    addEventListener('mousemove', wake); wake();
  }

  /* ── loading ── */
  function preload() {
    const first = videoEl('s1');
    const bar = $('#loadBar');
    return new Promise(res => {
      const t0 = Date.now();
      const tick = () => {
        let frac = 0;
        try { if (first.buffered.length && first.duration) frac = first.buffered.end(0) / first.duration; } catch (e) {}
        bar.style.transform = `scaleX(${Math.max(.08, Math.min(1, frac / .6))})`;
        if (frac >= .6 || first.readyState >= 4 || (first.readyState >= 3 && Date.now() - t0 > 2500) || Date.now() - t0 > 7000) return res();
        setTimeout(tick, 120);
      };
      tick();
    });
  }

  SM.deck = {
    go, next, prev, replay,
    get index() { return cur; },
    // QA helper: freeze the current slide (choreography + clip) at a given second
    seek(t) {
      if (!tl) return;
      tl.pause(); tl.time(t);
      if (activeVideo) { activeVideo.pause(); activeVideo.currentTime = Math.min(t, activeVideo.duration || t); }
    },
    async start() {
      fit(); addEventListener('resize', fit);
      SM.water.init($('#water'));
      slides.forEach((def, k) => {
        def.el = document.querySelectorAll('.slide')[k];
        def.ctx = { el: def.el, q: s => def.el.querySelector(s), qa: s => $$(s, def.el) };
        gsap.set(def.el, { autoAlpha: 0 });
        if (def.init) def.init(def.ctx);
      });
      $$('h1, h2, .phrase, .claim, .s4-end p, .lesson, .idea-text, .t-name').forEach(SM.tightPunct);
      bindInput();
      await Promise.all([document.fonts ? document.fonts.ready : null, preload()]);
      document.body.classList.remove('is-loading');
      const n = parseInt(location.hash.slice(1), 10);
      setTimeout(() => {
        started = true;
        go(pending !== null ? pending : (n >= 1 && n <= slides.length ? n - 1 : 0), { instant: true });
      }, 450);
    },
  };
})();
