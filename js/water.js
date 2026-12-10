/* SM.water — full-screen deep-water shader: depth gradient, god rays, caustic shimmer,
   marine snow and a precision grid. State values are 0–1 and tweened by the deck. */
window.SM = window.SM || {};
(function () {
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform float uTime, uStage, uBg, uGrid, uRays, uSnow, uDepth, uGlow;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float ar = uRes.x / uRes.y;
  vec2 p = vec2((uv.x - .5) * ar, uv.y);

  // depth gradient (deeper = darker, less light from above)
  vec3 abyss = vec3(.010, .035, .085), deep = vec3(.032, .110, .220), top = vec3(.075, .215, .370);
  vec3 col = mix(abyss, deep, smoothstep(-.05, .75, uv.y));
  col = mix(col, top, smoothstep(.45, 1.05, uv.y) * (1. - uDepth * .75));

  // god rays fanning from above the frame
  vec2 src = vec2(sin(uTime * .045) * .25, 1.6);
  vec2 d = p - src;
  float a = atan(d.x, -d.y);
  float r = n(vec2(a * 10. + uTime * .10, uTime * .04)) * n(vec2(a * 27. - uTime * .07, 3.1));
  r = smoothstep(.12, .75, r);
  float fall = smoothstep(.0, 1., uv.y) * (1. - smoothstep(.9, 1.6, length(d) - .4));
  col += vec3(.30, .58, .90) * r * fall * uRays * .32;

  // caustic shimmer near the top
  float c = n(p * 7. + vec2(uTime * .25, -uTime * .18)) * n(p * 11. - vec2(uTime * .2, uTime * .1));
  col += vec3(.35, .62, .95) * smoothstep(.25, .6, c) * smoothstep(.55, 1., uv.y) * uRays * .14;

  // soft center glow
  vec2 gp = p - vec2(0., .5);
  col += vec3(.10, .30, .85) * uGlow * exp(-dot(gp, gp) * 3.2) * .38;

  // precision grid, in stage pixels
  vec2 sp = gl_FragCoord.xy / uStage;
  vec2 g1 = abs(fract(sp / 48.) - .5) * 48.;
  vec2 g2 = abs(fract(sp / 240.) - .5) * 240.;
  float l1 = 1. - smoothstep(0., 1.1, min(g1.x, g1.y));
  float l2 = 1. - smoothstep(0., 1.3, min(g2.x, g2.y));
  float gm = smoothstep(1.15, .15, length((uv - vec2(.5, .48)) * vec2(ar * .9, 1.15)));
  col += vec3(.23, .51, .96) * (l1 * .045 + l2 * .085) * uGrid * gm;

  // vignette
  float v = smoothstep(1.35, .25, length((uv - .5) * vec2(ar * .78, 1.12)));
  col *= mix(.50, 1., v);

  // marine snow: three parallax layers of drifting specks
  float s = 0.;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float cell = mix(150., 52., fi / 2.) * uStage;
    vec2 q = gl_FragCoord.xy / cell + vec2(sin(uTime * .07 + fi * 2.) * .35, uTime * mix(.018, .05, fi / 2.));
    vec2 id = floor(q), f = fract(q) - .5;
    float k = h(id + fi * 13.);
    vec2 o = (vec2(h(id + 3.1), h(id + 7.7)) - .5) * .7;
    float dist = length(f - o) * cell;
    float size = mix(.7, 2.1, h(id + 1.9)) * mix(1.5, .9, fi / 2.) * uStage;
    float tw = .55 + .45 * sin(uTime * (.6 + k) + k * 6.283);
    s += step(.62, k) * smoothstep(size + 1.2 * uStage, size * .2, dist) * tw * mix(.45, .9, fi / 2.);
  }
  s *= uSnow * .55;
  vec3 snow = vec3(.80, .90, 1.) * s;

  float alpha = uBg;
  gl_FragColor = vec4(col * alpha + snow, clamp(alpha + s * (1. - alpha), 0., 1.));
}`;

  const state = { bg: 0, grid: 0, rays: .6, snow: 1, depth: .5, glow: 0 };
  let gl, prog, canvas, loc = {}, scale = 1, raf = 0, t0 = performance.now(), slowFrames = 0, last = 0, running = false;

  function compile(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * scale;
    const w = Math.round(innerWidth * dpr), hgt = Math.round(innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== hgt) { canvas.width = w; canvas.height = hgt; }
    gl.viewport(0, 0, w, hgt);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = now - last; last = now;
    // adaptive quality: sustained slow frames (while visible) lower the render scale; sustained fast frames restore it
    if (!document.hidden && dt < 120) {
      if (dt > 24) slowFrames++; else if (dt < 20) slowFrames--; // 60 Hz frames (~16.7 ms) count as healthy
      if (slowFrames > 45 && scale > .7) { scale = .66; slowFrames = 0; resize(); }
      else if (slowFrames < -240 && scale < 1) { scale = 1; slowFrames = 0; resize(); }
      slowFrames = Math.max(-300, Math.min(60, slowFrames));
    }
    const stageScale = Math.min(innerWidth / 1920, innerHeight / 1080) * (canvas.width / innerWidth);
    gl.uniform2f(loc.uRes, canvas.width, canvas.height);
    gl.uniform1f(loc.uTime, (now - t0) / 1000);
    gl.uniform1f(loc.uStage, Math.max(stageScale, .35));
    gl.uniform1f(loc.uBg, state.bg); gl.uniform1f(loc.uGrid, state.grid); gl.uniform1f(loc.uRays, state.rays);
    gl.uniform1f(loc.uSnow, state.snow); gl.uniform1f(loc.uDepth, state.depth); gl.uniform1f(loc.uGlow, state.glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function start() { if (!running && gl) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function setup() {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const pa = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(pa); gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 0, 0);
      ['uRes', 'uTime', 'uStage', 'uBg', 'uGrid', 'uRays', 'uSnow', 'uDepth', 'uGlow'].forEach(k => loc[k] = gl.getUniformLocation(prog, k));
      resize();
  }

  function init(el) {
    canvas = el;
    try {
      gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
      if (!gl) throw new Error('no webgl');
      setup();
      addEventListener('resize', resize);
      document.addEventListener('visibilitychange', () => (document.hidden || gl.isContextLost()) ? stop() : start());
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); document.documentElement.classList.add('no-webgl'); });
      canvas.addEventListener('webglcontextrestored', () => { try { setup(); document.documentElement.classList.remove('no-webgl'); start(); } catch (e) {} });
      start();
      return true;
    } catch (e) {
      document.documentElement.classList.add('no-webgl');
      return false;
    }
  }

  SM.water = { init, state };
})();
