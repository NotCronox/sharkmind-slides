/* 04 · What's next — timed to s4.mp4 (13.7 s): the camera rises from the deep to the sunlit surface.
   17 neutral nodes (no official UN icons or colours) stand for the Sustainable Development Goals. */
(function () {
  const N = 17, R = 236, CX = 320, CY = 320;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };

  SM.register({
    video: 's4',
    restAt: 7,
    gauge: .08,
    brand: true,
    water: { bg: 0, grid: 0, rays: 0, snow: .9, depth: .2, glow: 0 },
    shade: 'radial-gradient(34% 40% at 50% 45%, rgba(4,14,31,.5), rgba(4,14,31,0) 75%), linear-gradient(180deg, rgba(4,14,31,.55) 0%, rgba(4,14,31,.12) 16%, rgba(4,14,31,0) 32%, rgba(4,14,31,.7) 100%)',

    init(c) {
      const svg = c.q('#orbit');
      const spin = el('g', { class: 'spin' }, svg);
      el('circle', { cx: CX, cy: CY, r: R + 34, fill: 'none', stroke: 'rgba(148,169,195,.16)', 'stroke-width': 1.5, 'stroke-dasharray': '2 9' }, spin);
      el('circle', { cx: CX, cy: CY, r: R - 70, fill: 'none', stroke: 'rgba(56,189,248,.10)', 'stroke-width': 1 }, svg);
      // a comet of light that keeps travelling around the goals
      el('circle', { class: 'comet', cx: CX, cy: CY, r: R, fill: 'none', stroke: '#7DD3FC', 'stroke-width': 3, 'stroke-linecap': 'round',
        transform: `rotate(-90 ${CX} ${CY})`, style: 'filter: drop-shadow(0 0 8px #38BDF8)' }, svg);
      const ring = el('g', {}, svg);
      const links = el('g', {}, ring), nodes = el('g', {}, ring);
      const pts = [];
      for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + i * 2 * Math.PI / N;
        pts.push([CX + R * Math.cos(a), CY + R * Math.sin(a)]);
      }
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % N];
        el('line', { class: 'link', x1: p[0], y1: p[1], x2: q[0], y2: q[1] }, links);
        const g = el('g', { class: 'n', transform: `translate(${p[0]} ${p[1]})` }, nodes);
        el('circle', { class: 'node-halo', r: 26, fill: 'rgba(56,189,248,.0)' }, g);
        el('circle', { class: 'node', r: 15 }, g);
        const t = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'JB Mono, monospace', 'font-size': 11, fill: '#94A9C3' }, g);
        t.textContent = String(i + 1);
      });
      SM.split(c.q('.s4-end p'));
      c.linkLen = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    },

    build(tl, c) {
      const ease = 'expo.out';
      const spin = c.q('.spin'), nodes = c.qa('.n'), links = c.qa('.link');
      tl.fromTo(c.q('.head .kicker'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .9, ease }, .2);

      // the orbit assembles
      tl.fromTo(spin, { rotation: -60, svgOrigin: '320 320', opacity: 0 }, { rotation: 0, opacity: 1, duration: 3, ease: 'power3.out' }, .3);
      tl.fromTo(nodes, { scale: 0, transformOrigin: '50% 50%', autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .8, ease: 'back.out(2.4)', stagger: .07 }, .5);
      tl.fromTo(links, { strokeDasharray: c.linkLen, strokeDashoffset: c.linkLen }, { strokeDashoffset: 0, duration: .5, ease: 'power2.out', stagger: .07 }, .9);
      tl.fromTo(c.q('.orbit-core'), { autoAlpha: 0, scale: .8 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease }, .6);
      SM.count(tl, c.q('.orbit-core b'), 17, .6, 1.6, 0);

      // re-entry starts from the same unlit state as the first time
      tl.set(c.qa('.node'), { fill: '#0B2545', stroke: 'rgba(148,169,195,.45)' }, 0);
      tl.set(c.qa('.node-halo'), { fill: 'rgba(56,189,248,0)', attr: { r: 26 } }, 0);
      tl.set(c.qa('.n text'), { fill: '#94A9C3' }, 0);

      // a wave of light runs around the goals
      nodes.forEach((n, k) => {
        const node = n.querySelector('.node'), halo = n.querySelector('.node-halo'), t = 2.4 + k * .09;
        tl.to(node, { fill: '#2563EB', stroke: '#7DD3FC', duration: .4, ease: 'power2.out' }, t);
        tl.to(halo, { fill: 'rgba(56,189,248,.22)', duration: .4 }, t);
        tl.to(n.querySelector('text'), { fill: '#F7FAFE', duration: .4 }, t);
      });

      // the next step
      tl.fromTo(c.q('.s4-title'), { autoAlpha: 0, y: 40, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease }, 2.2);
      tl.fromTo(c.q('.s4-end .mark-tile'), { autoAlpha: 0, scale: .6, rotation: -12 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.1, ease: 'back.out(1.8)' }, 5.2);
      tl.fromTo(c.qa('.s4-end .w'), { autoAlpha: 0, y: 40, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease, stagger: .08 }, 5.35);

      // resting state: the outer ring turns slowly, a comet circles the goals, the halos breathe
      const circ = 2 * Math.PI * R, comet = c.q('.comet');
      tl.fromTo(comet, { opacity: 0, strokeDasharray: `90 ${circ}`, strokeDashoffset: 90 }, { opacity: 1, duration: .8 }, 3.6);
      tl.to(comet, { strokeDashoffset: 90 - circ, duration: 7, ease: 'none', repeat: -1 }, 3.6);
      tl.to(spin, { rotation: 360, svgOrigin: '320 320', duration: 120, ease: 'none', repeat: -1 }, 3.3);
      tl.to(c.qa('.node-halo'), { attr: { r: 32 }, duration: 2.2, ease: 'sine.inOut', stagger: { each: .13, repeat: -1, yoyo: true } }, 4.2);
    },
  });
})();
