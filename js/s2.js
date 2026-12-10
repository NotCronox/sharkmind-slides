/* 02 · How it works — real Dental IoT session (4 Nov 2026): six criteria, fixed weights, Σ 64.75 → 65/100. */
(function () {
  const CRITERIA = [
    ['Problem clarity and importance', 85, 20],
    ['Target customer definition', 75, 15],
    ['Differentiation vs alternatives', 70, 15],
    ['Evidence of demand and traction', 40, 20],
    ['Execution feasibility', 55, 15],
    ['Business model potential', 65, 15],
  ];
  const CIRC = 2 * Math.PI * 160; // ring circumference
  // a soft highlight that sweeps once across a card after it lands
  const sweep = (tl, card, t) => {
    const s = card.querySelector('.sheen');
    if (s) tl.fromTo(s, { '--sx': 0 }, { '--sx': 1, duration: 1.5, ease: 'power2.inOut' }, t);
  };
  SM.sweep = sweep;

  SM.register({
    restAt: 14.5,
    gauge: 1 / 3,
    brand: true,
    water: { bg: 1, grid: 1, rays: .55, snow: .7, depth: .55, glow: .35 },
    shade: null,

    init(c) {
      const bars = c.q('#bars'), sum = c.q('.sum');
      CRITERIA.forEach(([name, score, w]) => {
        const row = document.createElement('div');
        row.className = 'row';
        row.innerHTML = `<div class="row-top"><span class="row-name">${name}<em class="row-w">${w}%</em></span><b class="row-val mono">0</b></div>
          <div class="row-track"><i class="row-fill"></i></div><span class="row-contrib mono">+${(score * w / 100).toFixed(2)}</span>`;
        bars.insertBefore(row, sum);
      });
      c.qa('.card').forEach(card => { const s = document.createElement('span'); s.className = 'sheen'; card.appendChild(s); });
      c.wires = c.qa('.wire').map(p => p.getTotalLength());
      c.pulses = c.qa('.pulse').map(p => p.getTotalLength());
    },

    build(tl, c) {
      const ease = 'expo.out';
      // title
      tl.fromTo(c.q('.head .kicker'), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: .9, ease }, .1);
      tl.fromTo(c.q('.head h2'), { autoAlpha: 0, y: 34, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease }, .2);
      tl.fromTo(c.q('.footnote'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 1.0);

      // tools: how it was built
      const tools = c.qa('.tool');
      tl.fromTo(tools, { autoAlpha: 0, x: -40, filter: 'blur(10px)' }, { autoAlpha: 1, x: 0, filter: 'blur(0px)', duration: 1, ease, stagger: .16 }, .7);
      const gem = c.q('.tool.gemini');
      tl.fromTo(gem, { scale: 1 }, { scale: 1.045, duration: .35, ease: 'power2.out', yoyo: true, repeat: 1 }, 1.75);
      tl.fromTo(c.q('.spark'), { rotation: 0 }, { rotation: 180, duration: 1.4, ease: 'expo.out' }, 1.7);

      // the idea goes in
      const idea = c.q('.idea');
      tl.fromTo(idea, { autoAlpha: 0, y: 40, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.1, ease }, 2.3);
      sweep(tl, idea, 2.9);
      tl.fromTo(c.qa('.typing i'), { opacity: .25 }, { opacity: 1, duration: .45, ease: 'sine.inOut', stagger: { each: .15, repeat: -1, yoyo: true } }, 2.6);

      // wire: Gemini → criteria
      const wires = c.qa('.wire'), pulses = c.qa('.pulse');
      const drawWire = (k, t) => {
        tl.fromTo(wires[k], { strokeDasharray: `${c.wires[k]}`, strokeDashoffset: c.wires[k] }, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut' }, t);
        tl.set(wires[k], { strokeDasharray: '3 7' }, t + .82);
        tl.fromTo(c.qa('.k' + (k + 1)), { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(2.5)', stagger: .55 }, t);
        tl.fromTo(pulses[k], { opacity: 1, strokeDasharray: `40 ${c.pulses[k] + 60}`, strokeDashoffset: 40 },
          { strokeDashoffset: -c.pulses[k], duration: .9, ease: 'power1.inOut', repeat: -1, repeatDelay: 2.2 }, t + .3);
      };
      drawWire(0, 2.9);

      // six criteria fill to their individual scores
      const card = c.q('#bars'), rows = c.qa('.row');
      tl.fromTo(card, { autoAlpha: 0, y: 40, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease }, 3.1);
      tl.fromTo(rows, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .8, ease, stagger: .07 }, 3.35);
      rows.forEach((row, k) => {
        const [, score] = CRITERIA[k], t = 3.9 + k * .26;
        tl.fromTo(row.querySelector('.row-fill'), { scaleX: 0 }, { scaleX: score / 100, duration: 1.3, ease: 'expo.out' }, t);
        SM.count(tl, row.querySelector('.row-val'), score, t, 1.1, 0);
      });
      sweep(tl, card, 4.6);

      // weighted contributions stream into Σ
      const sumEl = c.q('#sumVal');
      rows.forEach((row, k) => {
        const chip = row.querySelector('.row-contrib'), t = 6.9 + k * .2;
        const dy = sumEl.offsetTop - (row.offsetTop + chip.offsetTop);
        tl.fromTo(chip, { autoAlpha: 0, x: 18, y: 0, scale: 1 }, { autoAlpha: 1, x: 0, duration: .45, ease: 'power2.out' }, t);
        tl.to(chip, { y: dy, autoAlpha: 0, scale: .7, duration: .75, ease: 'power3.in' }, t + .5);
      });
      SM.count(tl, sumEl, 64.75, 7.35, 1.9, 2);
      tl.fromTo(sumEl, { color: '#F7FAFE' }, { color: '#7DD3FC', duration: .3, yoyo: true, repeat: 1 }, 9.2);

      // Σ → ring: 65 / 100
      drawWire(1, 9.3);
      const ringFill = c.q('.ring-fill'), ringGlow = c.q('.ring-glow'), ringVal = c.q('#ringVal');
      tl.fromTo(c.q('.s2-ring'), { autoAlpha: 0, scale: .9 }, { autoAlpha: 1, scale: 1, duration: 1.1, ease }, 9.4);
      tl.fromTo([ringFill, ringGlow], { strokeDashoffset: CIRC }, { strokeDashoffset: CIRC * (1 - .65), duration: 1.9, ease: 'power3.inOut' }, 9.7);
      SM.count(tl, ringVal, 65, 9.7, 1.9, 0);
      tl.fromTo(ringGlow, { opacity: .35 }, { opacity: 1, duration: .25, yoyo: true, repeat: 1, ease: 'power2.out' }, 11.6);
      tl.fromTo(c.q('.ring-num'), { scale: 1 }, { scale: 1.06, duration: .25, yoyo: true, repeat: 1, ease: 'power2.out' }, 11.6);
      tl.fromTo(c.q('.ring-verdict'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .9, ease }, 11.9);

      // what comes with the score
      drawWire(2, 12.2);
      tl.fromTo(c.qa('.out'), { autoAlpha: 0, y: 40, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease, stagger: .22 }, 12.5);
      tl.fromTo(c.qa('.out li'), { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: .7, ease, stagger: .07 }, 12.8);

      c.qa('.out').forEach((o, k) => sweep(tl, o, 13.4 + k * .2));

      // resting state
      tl.to(ringGlow, { opacity: .55, duration: 2.6, ease: 'sine.inOut', repeat: -1, yoyo: true }, 14);
      tl.to(c.q('.spark'), { rotation: '+=360', duration: 14, ease: 'none', repeat: -1 }, 14);
    },
  });
})();
