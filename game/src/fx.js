// EFFECTS drawn over the screens: the logo putting itself together, a wipe of triangles between
// big moments, and sparks. Nothing here changes the game. It all stays off with "less motion".
const FX_COLORS = ['#cf3266', '#e54572', '#f45662', '#ff6854', '#ff7f4b', '#ff9746', '#ffb047', '#ffc93d', '#ffe98a'];
const fxRandom = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const asImage = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

// Triangle patterns used by the style sheet: the panel's edge, the buttons, the card pictures.
function facetPatterns() {
  const path = (p, fill) => `<path d="M${p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${fill}" stroke="${fill}" stroke-width=".6"/>`;
  const n = 26, rim = Array.from({ length: n + 1 }, (_, i) => [[i * 40, 5 + fxRandom(i, 1) * 6], [i * 40, 21 + fxRandom(i, 2) * 5]]);
  let edge = '', facets = '', dusk = '';
  for (let i = 0; i < n; i++) { const c = FX_COLORS[Math.min(7, Math.floor(i / n * 8))], d = FX_COLORS[Math.min(8, Math.floor(i / n * 8) + 1)], [a, b] = rim[i], [e, f] = rim[i + 1]; edge += i % 2 ? path([a, b, e], c) + path([b, f, e], d) : path([a, b, f], d) + path([a, f, e], c); }
  const mesh = (w, h, nx, ny, paint) => { let s = ''; const at = (i, j) => [i === 0 ? 0 : i === nx ? w : (i + (fxRandom(i, j) - 0.5) * 0.6) * w / nx, j === 0 ? 0 : j === ny ? h : (j + (fxRandom(j, i) - 0.5) * 0.6) * h / ny]; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); s += path([a, b, c], paint(i, j, 0)) + path([b, d, c], paint(i, j, 1)); } return s; };
  facets = mesh(400, 80, 7, 2, (i, j, k) => { const r = fxRandom(i + k * 9, j + 5); return r > 0.5 ? `rgba(255,255,255,${((r - 0.5) * 0.4).toFixed(2)})` : `rgba(190,20,70,${(r * 0.32).toFixed(2)})`; });
  dusk = mesh(320, 160, 6, 4, (i, j, k) => { const r = fxRandom(i + k * 7, j + 3); return ['#2b3aa8', '#3f4fd0', '#6a55d8', '#a85ac0'][Math.max(0, Math.min(3, Math.floor(j + r * 1.2 - 0.3)))]; });
  const wrap = (w, h, s) => asImage(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${s}</svg>`), root = document.documentElement.style;
  root.setProperty('--edge', wrap(1040, 26, edge)); root.setProperty('--facets', wrap(400, 80, facets)); root.setProperty('--dusk', wrap(320, 160, dusk));
}

// Each piece of the logo flies in from its own place: first the arrow, then the buildings, then the name.
function assembleLogo(box) {
  const all = box.querySelectorAll('path'); box.classList.add('assemble');
  all.forEach((p, i) => { const name = i >= all.length - 10, a = fxRandom(i, 4) * 6.28, far = name ? 60 : 420 + fxRandom(i, 5) * 500;
    p.style.setProperty('--x', `${name ? 0 : Math.cos(a) * far}px`); p.style.setProperty('--y', `${name ? far * 6 : Math.sin(a) * far}px`); p.style.setProperty('--r', `${name ? 0 : fxRandom(i, 6) * 500 - 250}deg`); p.style.setProperty('--d', `${name ? 1 + (i - all.length + 10) * 0.05 : i * 0.016}s`); });
}

function makeFx(canvas, isStill) {
  const g = canvas.getContext('2d'); let W = 0, H = 0, sparks = [], coins = [], wipe = null, raf = 0, last = 0;
  const size = () => { const k = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; canvas.width = W * k; canvas.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); };
  function loop(ms) {
    raf = 0; const dt = Math.min(0.09, (ms - last) / 1000); last = ms; g.clearRect(0, 0, W, H);
    if (wipe) {
      wipe.t += dt; const w = wipe, t = w.t;
      for (const c of w.cells) { const k = t < 0.5 ? (t - c.d * 0.28) / 0.2 : 1 - (t - 0.56 - c.d * 0.28) / 0.22, z = Math.max(0, Math.min(1, k)); if (!z) continue; g.fillStyle = c.c; g.beginPath(); c.p.forEach(([x, y], i) => { const a = c.x + (x - c.x) * z * 1.03, b = c.y + (y - c.y) * z * 1.03; if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.fill(); }
      if (!w.done && t > 0.5) { w.done = true; canvas.style.pointerEvents = 'none'; w.then(); }
      if (t > 1.1) wipe = null;
    }
    sparks = sparks.filter((s) => (s.t += dt) < s.life);
    for (const s of sparks) { s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; const k = Math.min(1, (1 - s.t / s.life) * 2) * s.s, a = s.t * s.spin; g.fillStyle = s.c; g.beginPath(); for (let i = 0; i < 3; i++) g.lineTo(s.x + Math.cos(a + i * 2.1) * k, s.y + Math.sin(a + i * 2.1 + s.t * 2) * k); g.fill(); }
    coins = coins.filter((c) => (c.t += dt) < c.life);
    for (const c of coins) { if (c.t < 0) continue; const k = c.t / c.life, e = k * k * (3 - 2 * k), h = Math.sin(k * Math.PI), x = c.x + (c.X - c.x) * e + c.side * h, y = c.y + (c.Y - c.y) * e - c.up * h; g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#ffe98a'; g.beginPath(); g.arc(x, y, 6.5 * Math.abs(Math.cos(k * 9)) + 1, 0, 7); g.fill(); }
    if (wipe || sparks.length || coins.length) raf = requestAnimationFrame(loop); else g.clearRect(0, 0, W, H);
  }
  const wake = () => { if (!raf) { size(); last = performance.now(); raf = requestAnimationFrame(loop); } };
  return {
    // Cover the screen with triangles, change what is behind them, and open again.
    wipe(then) {
      if (isStill()) return then();
      if (wipe && !wipe.done) return;
      size(); canvas.style.pointerEvents = 'auto'; const cells = [], u = Math.max(90, Math.min(W, H) / 5), nx = Math.ceil(W / u) + 1, ny = Math.ceil(H / u) + 1, at = (i, j) => [(i - 0.5 + (fxRandom(i, j) - 0.5) * 0.5) * u, (j - 0.5 + (fxRandom(j, i) - 0.5) * 0.5) * u];
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); [[a, b, c], [b, d, c]].forEach((p, k) => { const x = (p[0][0] + p[1][0] + p[2][0]) / 3, y = (p[0][1] + p[1][1] + p[2][1]) / 3, v = Math.max(0, Math.min(1, (x / W + 1 - y / H) / 2)), r = fxRandom(i + k * 31, j); cells.push({ p, x, y, d: v, c: v < 0.3 && r < 0.6 ? ['#141b4b', '#26309a', '#2f7bff'][Math.floor(r * 5)] : FX_COLORS[Math.max(0, Math.min(8, Math.floor(v * 9 + r * 1.6 - 0.8)))] }); }); }
      wipe = { t: 0, cells, then, done: false }; wake();
    },
    // Coins that fly from one thing on the screen to another.
    fly(from, to, n = 6) {
      if (isStill() || !from || !to) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); if (!a.width || !b.width) return;
      const x = a.left + a.width / 2, y = a.top + a.height / 2, X = b.left + b.width / 2, Y = b.top + b.height / 2;
      for (let i = 0; i < n; i++) coins.push({ x, y, X, Y, up: 60 + Math.random() * 90, side: (Math.random() - 0.5) * 70, t: -i * 0.06, life: 0.6 }); wake();
    },
    // Sparks from an element, or from a point on the screen.
    burst(from, n = 26, power = 1) {
      if (isStill()) return; const b = from.getBoundingClientRect ? from.getBoundingClientRect() : null, x = b ? b.left + b.width / 2 : from[0], y = b ? b.top + b.height / 2 : from[1], w = b ? b.width : 0;
      for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), q = (120 + Math.random() * 380) * power; sparks.push({ x: x + (Math.random() - 0.5) * w * 0.7, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: 900, t: 0, life: 0.6 + Math.random() * 0.6, s: 5 + Math.random() * 9, spin: Math.random() * 12 - 6, c: FX_COLORS[Math.floor(Math.random() * 9)] }); }
      wake();
    },
  };
}
