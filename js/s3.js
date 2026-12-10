/* 03 · Testing & learnings — timed to s3.mp4 (10.8 s): a shark silhouette drifts through the dark, then empty water. */
SM.register({
  video: 's3',
  restAt: 12.5,
  gauge: 2 / 3,
  brand: true,
  water: { bg: 0, grid: 0, rays: 0, snow: 1, depth: .9, glow: 0 },
  shade: 'linear-gradient(180deg, rgba(4,14,31,.45) 0%, rgba(4,14,31,.12) 45%, rgba(4,14,31,.55) 100%)',

  init(c) {
    SM.split(c.q('.head h2'));
    c.qa('.lesson').forEach(l => SM.split(l));
    c.qa('.card').forEach(card => { const s = document.createElement('span'); s.className = 'sheen'; card.appendChild(s); });
  },

  build(tl, c) {
    const ease = 'expo.out';
    tl.fromTo(c.q('.head .kicker'), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: .9, ease }, .1);
    tl.fromTo(c.qa('.head h2 .w'), { autoAlpha: 0, y: 36, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1, ease, stagger: .06 }, .2);

    // three fictional concepts, scored
    const tests = c.qa('.test');
    tl.fromTo(c.q('.pill'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .8, ease }, .6);
    tl.fromTo(tests, { autoAlpha: 0, y: 50, filter: 'blur(12px)', rotationX: -12 }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', rotationX: 0, duration: 1.2, ease, stagger: .16 }, .8);
    tests.forEach((card, k) => {
      const score = +card.dataset.score, t = 1.25 + k * .16;
      SM.count(tl, card.querySelector('.t-score i'), score, t, 1.5, 0);
      tl.fromTo(card.querySelector('.t-bar i'), { scaleX: 0 }, { scaleX: score / 100, duration: 1.6, ease: 'expo.out' }, t);
      SM.sweep(tl, card, t + .6);
    });

    // a confident sentence…
    const claim = c.q('.s3-claim');
    claim.classList.remove('glitch');
    tl.fromTo(claim, { autoAlpha: 0, y: 50, scale: .97, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 1.2, ease }, 3.9);
    tl.fromTo(claim.querySelector('.claim'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease }, 4.2);
    tl.fromTo(c.q('.badge.fact'), { autoAlpha: 0, scale: .6 }, { autoAlpha: 1, scale: 1, duration: .7, ease: 'back.out(2.2)' }, 5.0);
    tl.fromTo(claim.querySelector('.claim-note'), { autoAlpha: 0 }, { autoAlpha: 0, duration: .01 }, 0);
    tl.to(tests, { autoAlpha: .32, filter: 'blur(2px)', scale: .97, duration: 1.2, ease: 'power2.inOut' }, 5.6);

    // …that has no evidence behind it
    tl.fromTo(c.q('.scan'), { autoAlpha: 0, x: -170 }, { autoAlpha: 1, x: 1180, duration: 1.1, ease: 'power2.inOut' }, 6.4);
    tl.to(c.q('.scan'), { autoAlpha: 0, duration: .3 }, 7.25);
    tl.call(() => claim.classList.add('glitch'), null, 6.95);
    tl.call(() => claim.classList.remove('glitch'), null, 7.7);
    tl.to(c.q('.badge.fact'), { autoAlpha: 0, scale: .7, filter: 'blur(6px)', duration: .3, ease: 'power2.in' }, 7.0);
    tl.fromTo(c.q('.badge.assume'), { autoAlpha: 0, scale: 1.35 }, { autoAlpha: 1, scale: 1, duration: .8, ease: 'back.out(2)' }, 7.2);
    tl.fromTo(claim, { borderColor: 'rgba(148,169,195,.16)' }, { borderColor: 'rgba(245,158,11,.55)', duration: .8, ease: 'power2.out' }, 7.2);
    tl.fromTo(claim.querySelector('mark'), { '--hl': 0 }, { '--hl': 1, duration: .7, ease: 'expo.out' }, 7.5);
    tl.to(claim.querySelector('.claim-note'), { autoAlpha: 1, duration: .8 }, 7.8);

    // the lesson
    const lesson = c.q('.s3-lesson');
    tl.to(claim, { autoAlpha: .75, y: -20, scale: .98, duration: 1, ease: 'power2.inOut' }, 9.6);
    tl.fromTo(lesson.querySelector('.kicker'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .8, ease }, 9.8);
    const parts = c.qa('.lesson');
    tl.fromTo(parts[0].querySelectorAll('.w'), { autoAlpha: 0, y: 50, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease, stagger: .08 }, 10.1);
    tl.fromTo(c.q('.lesson-plus'), { autoAlpha: 0, scale: .4, rotation: -90 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: .9, ease: 'back.out(2)' }, 10.6);
    tl.fromTo(parts[1].querySelectorAll('.w'), { autoAlpha: 0, y: 50, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease, stagger: .08 }, 10.8);

    // resting state
    tl.to(c.q('.badge.assume'), { boxShadow: '0 0 46px rgba(245,158,11,.45)', duration: 1.8, ease: 'sine.inOut', repeat: -1, yoyo: true }, 12.5);
    tl.fromTo(lesson, { y: 0 }, { y: -6, duration: 3.4, ease: 'sine.inOut', repeat: -1, yoyo: true }, 12.5);
  },
});
