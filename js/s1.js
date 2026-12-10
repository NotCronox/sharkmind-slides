/* 01 · Hook & project — timed to s1.mp4 (17.3 s):
   sunset surface → lens goes under ≈5.65 s → shark approaches → mouth fills the frame ≈15.8 s. */
SM.register({
  video: 's1',
  restAt: 21,
  gauge: 0,
  brand: false,
  water: { bg: 0, grid: 0, rays: 0, snow: .75, depth: .3, glow: 0 },
  shade: 'linear-gradient(180deg, rgba(4,14,31,0) 35%, rgba(4,14,31,.5) 100%), linear-gradient(90deg, rgba(4,14,31,.35), rgba(4,14,31,0) 55%)',

  init(c) {
    SM.split(c.q('.sink'), 'chars');
    c.qa('.q-line').forEach(l => SM.split(l));
    SM.split(c.q('.wordmark.xl b'), 'chars');
    SM.split(c.q('.wordmark.xl i'), 'chars');
    const body = c.q('.fin-body');
    c.finLen = body.getTotalLength();
  },

  build(tl, c) {
    const phrases = c.qa('.phrase');
    const blurIn = { autoAlpha: 0, y: 46, filter: 'blur(16px)', scale: 1.03 };
    const sharp = { autoAlpha: 1, y: 0, filter: 'blur(0px)', scale: 1, duration: 1, ease: 'expo.out' };
    const sinkOut = { autoAlpha: 0, y: 90, filter: 'blur(12px)', duration: .85, ease: 'power2.in' };

    // three beats that sink, one after another
    [.35, 1.75, 3.15].forEach((t, k) => {
      tl.fromTo(phrases[k], blurIn, Object.assign({}, sharp), t);
      tl.to(phrases[k], sinkOut, t + 1.05);
    });

    // "And in the end, no customers." — dissolves as the lens goes under
    const last = phrases[3], small = last.querySelector('small'), chars = last.querySelectorAll('.sink .ch');
    tl.fromTo(last, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, 4.3);
    tl.fromTo(small, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .8, ease: 'expo.out' }, 4.3);
    tl.fromTo(chars, { autoAlpha: 0, y: 40, filter: 'blur(10px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .9, ease: 'expo.out', stagger: .025 }, 4.55);
    tl.to(chars, {
      y: () => gsap.utils.random(120, 260), x: () => gsap.utils.random(-30, 30), rotation: () => gsap.utils.random(-28, 28),
      autoAlpha: 0, filter: 'blur(7px)', duration: 1.9, ease: 'power2.in', stagger: { each: .035, from: 'center' },
    }, 6.0);
    tl.to(small, { autoAlpha: 0, y: 30, filter: 'blur(6px)', duration: 1, ease: 'power2.in' }, 6.2);

    // the question rises through a mask, word by word
    const words = c.qa('.s1-q .w');
    tl.fromTo(c.q('.s1-q'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, 7.0);
    tl.fromTo(words, { yPercent: 115, rotation: 4 }, { yPercent: 0, rotation: 0, duration: 1.1, ease: 'expo.out', stagger: .055 }, 7.0);
    tl.to(c.q('.s1-q'), { autoAlpha: 0, y: -24, filter: 'blur(10px)', duration: .8, ease: 'power2.in' }, 10.9);

    // "Hi, I'm Karina"
    const me = c.q('.s1-me');
    tl.fromTo(me, { autoAlpha: 0, '--line': 0 }, { autoAlpha: 1, '--line': 1, duration: .9, ease: 'expo.out' }, 11.4);
    tl.fromTo(me.children, { autoAlpha: 0, x: -36, filter: 'blur(8px)' },
      { autoAlpha: 1, x: 0, filter: 'blur(0px)', duration: 1, ease: 'expo.out', stagger: .12 }, 11.5);
    tl.to(me, { autoAlpha: 0, x: -20, filter: 'blur(8px)', duration: .6, ease: 'power2.in' }, 15.6);

    // the bite: the frame goes dark and SharkMind surfaces
    tl.fromTo(c.q('.s1-black'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .45, ease: 'power2.in' }, 16.62);
    const glow = c.q('.brand-glow'), tile = c.q('.s1-brand .mark-tile');
    const body = c.q('.fin-body'), line = c.q('.fin-line');
    tl.fromTo(glow, { autoAlpha: 0, scale: .5 }, { autoAlpha: 1, scale: 1, duration: 2.2, ease: 'expo.out' }, 16.95);
    tl.fromTo(tile, { autoAlpha: 0, scale: .72, y: 40, rotation: -8 }, { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 1.3, ease: 'expo.out' }, 17.05);
    tl.fromTo(body, { strokeDasharray: c.finLen, strokeDashoffset: c.finLen, fillOpacity: 0 },
      { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 17.25);
    tl.to(body, { fillOpacity: 1, duration: .7, ease: 'power2.out' }, 18.0);
    tl.fromTo(line, { opacity: 0 }, { opacity: 1, duration: .6 }, 18.25);
    tl.fromTo(c.qa('.wordmark.xl .ch'), { autoAlpha: 0, y: 70, filter: 'blur(12px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out', stagger: .045 }, 17.65);
    tl.fromTo(c.q('.brand-tag'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out' }, 18.6);

    // resting state: the glow breathes, the tile floats
    tl.to(glow, { scale: 1.08, opacity: .75, duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true }, 19.3);
    tl.to(tile, { y: -8, duration: 3.6, ease: 'sine.inOut', repeat: -1, yoyo: true }, 19.6);
  },
});
