// SOUND EFFECTS. Every sound is made here by the page itself, so there are no recordings to load or license.
// The instruments copy how Mongolian ones work: a plucked yatga, a bowed morin khuur, throat singing, a big drum, and hooves.
// To change a sound, change its line in SOUNDS. To change where it plays, look for play('name') in ui.js.
// All of this sits in one function, because a helper thread runs a copy of it (see makeSpeaker).
function soundWorkshop() {
  const SOUND_RATE = 32000;
  const NOTE = [146.83, 164.81, 185, 220, 246.94, 293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880, 987.77, 1174.66]; // five notes to an octave, as in Mongolian songs

  // ---------- The instruments. Each one adds itself to o, a row of numbers, starting at a time in seconds ----------
  const synth = (() => {
    const R = SOUND_RATE, TAU = Math.PI * 2;
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1; // the same "random" every time
    // A string that is pulled and let go: a short noise runs round and round and loses its edge.
    function pluck(o, at, f, gain = 1, { soft = 0.5, ring = 1.2, slide = 0 } = {}) {
      const size = R / f - 0.38, n = Math.ceil(size), line = new Float32Array(n + 2), start = Math.floor(at * R), len = Math.min(o.length - start, Math.floor(ring * 2.2 * R));
      let low = 0; for (let i = 0; i < n; i++) { low += (rnd() - low) * (1 - soft * 0.85); line[i] = low; }
      const comb = Math.floor(n * 0.18), raw = line.slice(); for (let i = 0; i < n; i++) line[i] = raw[i] - 0.8 * raw[(i + n - comb) % n]; // pulled near the bridge
      const keep = Math.pow(0.001, 1 / (f * ring)), part = n - size;
      let k = 0, last = 0, body = 0, body2 = 0;
      for (let i = 0; i < len; i++) {
        const bend = slide ? slide * Math.exp(-i / (R * 0.05)) : 0, a = line[k], b = line[(k + 1) % n], v = a + (b - a) * Math.min(1, part + bend);
        const next = (v * 0.62 + last * 0.38) * keep; last = v; line[k] = next; k = (k + 1) % n;
        body += (v - body) * 0.16; body2 += (body - body2) * 0.04; // the wooden box under the strings
        o[start + i] += (v * 0.7 + (body - body2) * 0.9) * gain * Math.min(1, i / 24);
      }
    }
    // The morin khuur: a bowed string with a warm, slightly nasal voice.
    function bow(o, at, f, secs, gain = 1, { to = f, attack = 0.09, shake = 0.006 } = {}) {
      const T = 1024, wave = new Float32Array(T), top = Math.min(28, Math.floor(R * 0.42 / Math.max(f, to)));
      for (let h = 1; h <= top; h++) { const hz = h * f, amp = (1 / h) * (0.35 + 1.3 * Math.exp(-(((hz - 480) / 260) ** 2)) + 1.1 * Math.exp(-(((hz - 1350) / 420) ** 2)) + 0.35 * Math.exp(-(((hz - 2600) / 700) ** 2))); for (let i = 0; i < T; i++) wave[i] += Math.sin(TAU * h * i / T + h * h * 0.7) * amp; }
      const start = Math.floor(at * R), len = Math.min(o.length - start, Math.floor(secs * R)); let ph = 0, n1 = 0, n2 = 0;
      for (let i = 0; i < len; i++) {
        const s = i / R, glide = f + (to - f) * Math.min(1, Math.max(0, (s - secs * 0.35) / (secs * 0.3))), hz = glide * (1 + shake * Math.min(1, s / 0.35) * Math.sin(TAU * 5.4 * s));
        ph += hz * T / R; const p = ph % T, q = Math.floor(p), v = wave[q] + (wave[(q + 1) % T] - wave[q]) * (p - q);
        n1 += (rnd() - n1) * 0.35; n2 += (n1 - n2) * 0.12;
        const env = Math.min(1, s / attack) * Math.min(1, (secs - s) / Math.min(0.22, secs * 0.4)) * (0.88 + 0.12 * Math.sin(TAU * 0.9 * s + 1));
        o[start + i] += (v * 0.5 + (n1 - n2) * 0.09) * env * gain;
      }
    }
    // Throat singing: one low note, and above it a whistle that walks on that note's own harmonics.
    function throat(o, at, f, secs, gain, walk) {
      const start = Math.floor(at * R), len = Math.min(o.length - start, Math.floor(secs * R)), T = 1024, wave = new Float32Array(T);
      for (let h = 1; h <= 18; h++) { const hz = h * f, amp = 0.5 / h + 0.5 * Math.exp(-(((hz - 420) / 170) ** 2)) / Math.sqrt(h); for (let i = 0; i < T; i++) wave[i] += Math.sin(TAU * h * i / T + h * 1.9) * amp; }
      let ph = 0, wh = 0, harmonic = walk[0][1], step = 0;
      for (let i = 0; i < len; i++) {
        const s = i / R; while (step + 1 < walk.length && s >= walk[step + 1][0]) step++;
        harmonic += (walk[step][1] - harmonic) * 0.0012;
        const hz = f * (1 + 0.004 * Math.sin(TAU * 4.6 * s)); ph += hz / R; wh += hz * harmonic / R;
        const env = Math.min(1, s / 0.35) * Math.min(1, (secs - s) / 0.5), v = wave[Math.floor((ph % 1) * T)];
        o[start + i] += (v * 0.42 + Math.sin(TAU * wh) * 0.34 * Math.min(1, s / 0.7) * (0.85 + 0.15 * Math.sin(TAU * 5.1 * s))) * env * gain;
      }
    }
    // Something hit: a few tones that die away. Used for the drum, wood, metal, glass and hooves.
    function hit(o, at, gain, tones, noise = 0, dark = 0.3, noiseTime = 0.012) {
      const start = Math.floor(at * R), long = Math.max(noise ? noiseTime : 0, ...tones.map((x) => x[2])), len = Math.min(o.length - start, Math.floor(long * 7 * R)); let low = 0;
      const ph = tones.map(() => 0);
      for (let i = 0; i < len; i++) {
        const s = i / R; let v = 0;
        tones.forEach(([f, a, time, drop = 0], k) => { ph[k] += f * (1 + drop * Math.exp(-s / 0.028)) / R; v += Math.sin(TAU * ph[k]) * a * Math.exp(-s / time); });
        if (noise) { low += (rnd() - low) * dark; v += low * noise * Math.exp(-s / noiseTime); }
        o[start + i] += v * gain * Math.min(1, i / 16);
      }
    }
    const drum = (o, at, gain = 1, f = 62) => hit(o, at, gain, [[f, 1, 0.24, 1.1], [f * 1.59, 0.35, 0.12, 0.6], [f * 2.14, 0.2, 0.07], [f * 3.6, 0.34, 0.045], [f * 5.8, 0.16, 0.022]], 1, 0.22, 0.02);
    const wood = (o, at, gain = 1, f = 420) => hit(o, at, gain, [[f, 0.9, 0.028], [f * 2.57, 0.4, 0.014], [f * 0.5, 0.4, 0.03]], 0.7, 0.5, 0.006);
    const metal = (o, at, gain = 1, f = 640, ring = 0.3) => hit(o, at, gain, [[f, 0.5, ring], [f * 1.51, 0.38, ring * 0.8], [f * 2.32, 0.34, ring * 0.55], [f * 3.87, 0.22, ring * 0.3], [f * 5.4, 0.14, ring * 0.16]], 0.4, 0.7, 0.004);
    const bell = (o, at, gain = 1, f = 880, ring = 0.5) => hit(o, at, gain, [[f, 0.6, ring], [f * 2.003, 0.26, ring * 0.6], [f * 2.98, 0.18, ring * 0.35], [f * 4.21, 0.08, ring * 0.16]], 0.1, 0.6, 0.003);
    const hoof = (o, at, gain = 1, f = 1) => hit(o, at, gain, [[610 * f, 0.7, 0.017], [1130 * f, 0.42, 0.009], [105, 0.9, 0.032, 0.6]], 0.6, 0.25, 0.014);
    // Air: noise with a moving pitch. path and loud are lists of [time, value].
    const along = (list, s) => { let i = 1; while (i < list.length - 1 && s > list[i][0]) i++; const [a, x] = list[i - 1], [b, y] = list[i]; return x + (y - x) * Math.max(0, Math.min(1, (s - a) / (b - a))); };
    function air(o, at, path, loud, narrow = 0.6) {
      const start = Math.floor(at * R), len = Math.min(o.length - start, Math.floor(loud[loud.length - 1][0] * R)); let low = 0, band = 0, f = 0, g = 0;
      for (let i = 0; i < len; i++) {
        if (i % 32 === 0) { const s = i / R; f = 2 * Math.sin(Math.PI * Math.min(along(path, s), R / 7) / R); g = along(loud, s); }
        low += f * band; const high = rnd() - low - narrow * band; band += f * high; o[start + i] += band * g * Math.sqrt(narrow);
      }
    }
    // An echo from the valley.
    function valley(o, amount = 0.25, size = 1) {
      const wet = new Float32Array(o.length);
      for (const [d, k] of [[1557, 0.8], [1777, 0.78], [2039, 0.76], [2311, 0.74]]) { const n = Math.floor(d * size), line = new Float32Array(n); let i = 0, low = 0; for (let j = 0; j < o.length; j++) { const v = line[i]; low += (v - low) * 0.45; line[i] = o[j] + low * k; wet[j] += v * 0.25; i = (i + 1) % n; } }
      for (const n of [241, 83]) { const line = new Float32Array(n); let i = 0; for (let j = 0; j < o.length; j++) { const v = line[i], x = wet[j]; line[i] = x + v * 0.6; wet[j] = v - x * 0.6; i = (i + 1) % n; } }
      for (let j = 0; j < o.length; j++) o[j] += wet[j] * amount;
    }
    return { pluck, bow, throat, hit, drum, wood, metal, bell, hoof, air, valley, begin: (name) => { seed = 7; for (const c of name) seed = (seed * 31 + c.charCodeAt(0)) % 2147483646 + 1; } };
  })();

  // ---------- The sounds: [seconds, how loud from 0 to 1, how to make it] ----------
  const strum = (o, at, notes, gap, gain = 1, more) => notes.forEach((n, i) => synth.pluck(o, at + i * gap, NOTE[n], gain, { ring: 1.1, soft: 0.45, ...more }));
  const gallop = (o, from, to, gain) => { for (let t = from, n = 0; t < to; t += 0.36, n++) [0, 0.1, 0.2].forEach((d, i) => synth.hoof(o, t + d + (i ? 0.004 * ((n * 7 + i) % 5) : 0), gain * [0.7, 0.85, 1][i] * Math.min(1, 0.45 + n * 0.16), [1.08, 0.94, 1][i])); };
  const SOUNDS = {
    // Small ones, for the hand
    tap: [0.22, 0.2, (o) => synth.wood(o, 0, 0.8, 520)],
    open: [0.5, 0.2, (o) => { synth.air(o, 0, [[0, 500], [0.16, 1700]], [[0, 0], [0.06, 0.5], [0.2, 0]], 0.9); synth.pluck(o, 0.05, NOTE[5], 0.5, { ring: 0.4, soft: 0.8 }); }],
    close: [0.4, 0.17, (o) => { synth.air(o, 0, [[0, 1500], [0.15, 450]], [[0, 0], [0.03, 0.5], [0.17, 0]], 0.9); synth.wood(o, 0.07, 0.4, 330); }],
    pick: [0.9, 0.34, (o) => { synth.pluck(o, 0, NOTE[8], 1, { ring: 0.8, slide: 0.35 }); }],
    pick2: [0.9, 0.34, (o) => { synth.pluck(o, 0, NOTE[10], 1, { ring: 0.8, slide: 0.35 }); }],
    drop: [0.6, 0.27, (o) => { synth.pluck(o, 0, NOTE[5], 1, { ring: 0.28, soft: 0.85 }); synth.wood(o, 0, 0.25, 300); }],
    no: [0.45, 0.34, (o) => { synth.drum(o, 0, 0.8, 88); synth.wood(o, 0, 0.5, 210); synth.wood(o, 0.1, 0.4, 180); }],
    coins: [0.7, 0.27, (o) => { [0, 0.055, 0.125].forEach((t, i) => synth.metal(o, t, [0.7, 0.9, 0.6][i], [2090, 2480, 2790][i], 0.075)); }],
    crew: [0.9, 0.34, (o) => { [0, 0.13].forEach((t, i) => synth.wood(o, t, 1 - i * 0.2, 360)); synth.pluck(o, 0.24, NOTE[8], 0.6, { ring: 0.6 }); }],
    law: [0.8, 0.4, (o) => { synth.wood(o, 0, 1, 240); synth.drum(o, 0, 0.6, 105); synth.wood(o, 0.19, 0.8, 250); synth.drum(o, 0.19, 0.45, 110); }],
    sign: [1, 0.42, (o) => { [0, 0.1, 0.17].forEach((t, i) => synth.air(o, t, [[0, 3200], [0.05, 4300 - i * 500], [0.09, 2800]], [[0, 0], [0.02, 0.35], [0.09, 0]], 0.5)); synth.drum(o, 0.36, 0.9, 92); synth.wood(o, 0.36, 0.7, 260); synth.pluck(o, 0.44, NOTE[8], 0.35, { ring: 0.5 }); }],
    better: [1.4, 0.42, (o) => { [0, 0.12].forEach((t) => synth.wood(o, t, 0.6, 380)); strum(o, 0.22, [5, 8, 10, 12], 0.06, 0.8); }],
    // Building. The sound tells what is being built
    build: [1.1, 0.42, (o) => { [0, 0.15, 0.3].forEach((t, i) => synth.wood(o, t, [0.8, 0.9, 1][i], [390, 410, 340][i])); synth.pluck(o, 0.4, NOTE[8], 0.55, { ring: 0.6 }); }],
    build_factory: [1.5, 0.42, (o) => { synth.metal(o, 0, 0.7, 520, 0.22); synth.metal(o, 0.17, 0.9, 480, 0.26); synth.drum(o, 0.17, 0.5, 80); synth.air(o, 0.34, [[0, 4200], [0.6, 2600]], [[0, 0], [0.05, 0.42], [0.7, 0]], 0.9); }],
    build_rail: [1.7, 0.42, (o) => { [0, 0.1, 0.36, 0.46].forEach((t, i) => { synth.metal(o, t, 0.45, 300 + (i % 2) * 40, 0.05); synth.drum(o, t, 0.4, 95); }); [[311, 0.6], [370, 0.5], [466, 0.42]].forEach(([f, g]) => synth.bow(o, 0.62, f, 0.8, g, { shake: 0.002, attack: 0.05 })); synth.valley(o, 0.4); }],
    build_wind: [1.7, 0.38, (o) => { [0, 0.45, 0.9].forEach((t) => synth.air(o, t, [[0, 320], [0.2, 900], [0.5, 300]], [[0, 0], [0.2, 0.9], [0.55, 0]], 0.5)); synth.pluck(o, 0.1, NOTE[8], 0.4); synth.pluck(o, 0.55, NOTE[11], 0.4); }],
    build_power: [1.2, 0.36, (o) => { synth.bow(o, 0, 110, 0.9, 0.55, { to: 220, shake: 0, attack: 0.2 }); synth.air(o, 0.05, [[0, 5200], [0.2, 6500]], [[0, 0.3], [0.03, 0], [0.07, 0.25], [0.1, 0]], 0.7); synth.bell(o, 0.5, 0.5, NOTE[13], 0.25); }],
    build_land: [1.7, 0.36, (o) => { synth.air(o, 0, [[0, 900], [0.6, 2100], [1.2, 1000]], [[0, 0], [0.4, 0.3], [1.3, 0]], 1); [[0.05, 610], [0.32, 700], [0.7, 640]].forEach(([t, f]) => synth.metal(o, t, 0.45, f, 0.13)); synth.valley(o, 0.3); }],
    build_water: [1.3, 0.36, (o) => { [[0, 520], [0.13, 760], [0.24, 610], [0.42, 940]].forEach(([t, f]) => synth.hit(o, t, 0.7, [[f, 1, 0.05, -0.45]], 0)); synth.air(o, 0.1, [[0, 1100], [0.9, 700]], [[0, 0], [0.2, 0.25], [0.95, 0]], 1); synth.valley(o, 0.3); }],
    build_people: [1.4, 0.4, (o) => { strum(o, 0, [5, 7, 8, 10], 0.085, 0.75); synth.bell(o, 0.34, 0.25, NOTE[13], 0.35); }],
    // The road through the years: a gallop that gets nearer
    ride: [2.9, 0.44, (o) => { gallop(o, 0, 2.45, 0.85); synth.air(o, 0, [[0, 350], [1.4, 900], [2.8, 400]], [[0, 0], [1.2, 0.28], [2.8, 0]], 0.7); strum(o, 0.36, [3, 5, 6, 8, 10], 0.42, 0.38, { ring: 0.7 }); }],
    start: [3.4, 0.5, (o) => { synth.drum(o, 0, 1, 58); synth.throat(o, 0.05, 110, 2.9, 0.8, [[0, 8], [0.75, 9], [1.1, 10], [1.5, 12]]); strum(o, 0.2, [3, 5, 8], 0.12, 0.5); synth.drum(o, 1.5, 0.7, 58); synth.valley(o, 0.45, 1.3); }],
    promise: [1.5, 0.46, (o) => { synth.drum(o, 0, 1); synth.drum(o, 0.2, 0.7); strum(o, 0.2, [3, 5, 8, 10], 0.05, 0.8); synth.valley(o, 0.35); }],
    // The news of this turn
    news: [2.2, 0.46, (o) => { synth.drum(o, 0, 1); synth.drum(o, 0.26, 0.7); synth.bow(o, 0.3, NOTE[2], 1.4, 0.75, { to: NOTE[1] }); synth.valley(o, 0.4); }],
    news_wind: [3, 0.46, (o) => { synth.air(o, 0, [[0, 300], [0.7, 950], [1.2, 560], [1.9, 1150], [3, 300]], [[0, 0], [0.7, 0.9], [1.2, 0.5], [1.8, 0.9], [2.9, 0]], 0.16); synth.air(o, 0, [[0, 2200], [3, 1800]], [[0, 0], [0.8, 0.12], [2.9, 0]], 1); synth.drum(o, 0.1, 0.7); synth.bow(o, 0.5, NOTE[1], 1.6, 0.3, { to: NOTE[0] }); }],
    news_water: [2.6, 0.44, (o) => { synth.air(o, 0, [[0, 260], [0.9, 620], [2.5, 300]], [[0, 0], [0.6, 1], [1.4, 0.7], [2.5, 0]], 1); for (let i = 0; i < 9; i++) synth.hit(o, 0.3 + i * 0.19 + (i % 3) * 0.04, 0.22, [[420 + (i * 173) % 460, 1, 0.045, -0.4]], 0); synth.drum(o, 0, 0.9, 54); synth.valley(o, 0.25); }],
    news_fire: [2.6, 0.44, (o) => { synth.air(o, 0, [[0, 240], [2.6, 420]], [[0, 0], [0.5, 0.8], [2.5, 0]], 1); for (let i = 0; i < 26; i++) synth.hit(o, 0.1 + ((i * 0.6180339) % 1) * 2.2, 0.2 + ((i * 7) % 5) * 0.09, [[1500 + (i * 397) % 1900, 0.5, 0.004]], 1, 0.6, 0.005); synth.bow(o, 0.4, NOTE[2], 1.4, 0.35, { to: NOTE[1] }); synth.drum(o, 0, 0.8); }],
    news_dark: [2.2, 0.44, (o) => { synth.bow(o, 0, 220, 1.5, 0.75, { to: 58, shake: 0, attack: 0.03 }); [0, 0.09, 0.15].forEach((t) => synth.air(o, t, [[0, 5200], [0.05, 3800]], [[0, 0.5], [0.04, 0]], 0.7)); synth.drum(o, 1.1, 0.9, 50); synth.valley(o, 0.3); }],
    news_fall: [2.2, 0.44, (o) => { [8, 6, 5, 3, 1].forEach((n, i) => synth.pluck(o, i * 0.17, NOTE[n], 0.8, { ring: 0.7, soft: 0.6 })); synth.drum(o, 0.86, 1, 54); synth.bow(o, 0.86, NOTE[0], 1.1, 0.5); synth.valley(o, 0.35); }],
    news_road: [2.3, 0.44, (o) => { synth.bow(o, 0, 185, 0.4, 0.55, { shake: 0, attack: 0.02 }); synth.bow(o, 0, 233, 0.4, 0.5, { shake: 0, attack: 0.02 }); synth.bow(o, 0.52, 185, 0.7, 0.55, { shake: 0, attack: 0.02 }); synth.bow(o, 0.52, 233, 0.7, 0.5, { shake: 0, attack: 0.02 }); synth.metal(o, 1.25, 0.8, 190, 0.3); synth.drum(o, 1.25, 0.9, 60); synth.valley(o, 0.35); }],
    news_care: [2.4, 0.42, (o) => { [0, 0.75].forEach((t) => synth.bell(o, t, 0.7, NOTE[7], 0.6)); synth.bow(o, 0.3, NOTE[3], 1.7, 0.5, { to: NOTE[2] }); synth.valley(o, 0.4); }],
    news_crowd: [2.3, 0.46, (o) => { [0, 0.36, 0.72, 0.9, 1.08].forEach((t, i) => { synth.drum(o, t, i === 4 ? 1 : 0.75, 74); synth.wood(o, t + 0.18, 0.35, 300); }); [150, 178, 202].forEach((f, i) => synth.bow(o, 0.05 + i * 0.05, f, 1.8, 0.28, { shake: 0.02, attack: 0.5 })); synth.valley(o, 0.35); }],
    news_good: [2.2, 0.44, (o) => { strum(o, 0, [5, 6, 8, 10, 11, 13], 0.075, 0.75); synth.bow(o, 0.3, NOTE[8], 1.3, 0.35, { to: NOTE[10] }); synth.bell(o, 0.5, 0.25, NOTE[13], 0.5); synth.valley(o, 0.35); }],
    phone: [2.1, 0.44, (o) => { [0, 0.95].forEach((t) => { for (let i = 0; i < 13; i++) synth.metal(o, t + i * 0.045, 0.5, i % 2 ? 1180 : 1400, 0.09); }); synth.valley(o, 0.2); }],
    found: [1.6, 0.42, (o) => { synth.air(o, 0, [[0, 700], [0.3, 1900]], [[0, 0], [0.15, 0.25], [0.4, 0]], 1); strum(o, 0.12, [10, 13, 15], 0.09, 0.7); synth.bell(o, 0.4, 0.35, NOTE[15], 0.45); synth.valley(o, 0.3); }],
    // What answers a tap on the map
    bleat: [0.7, 0.32, (o) => { synth.bow(o, 0, 430, 0.5, 0.8, { to: 360, attack: 0.03, shake: 0.09 }); synth.bow(o, 0.02, 868, 0.42, 0.3, { to: 720, attack: 0.03, shake: 0.09 }); }],
    whistle: [1.3, 0.3, (o) => { [[0, 0.3], [0.38, 0.75]].forEach(([at, secs]) => { synth.bow(o, at, 466, secs, 0.5, { shake: 0, attack: 0.03 }); synth.bow(o, at, 587, secs, 0.45, { shake: 0, attack: 0.03 }); synth.air(o, at, [[0, 2400], [secs, 2300]], [[0, 0], [0.04, 0.3], [secs, 0]], 1); }); }],
    bell: [2, 0.34, (o) => { synth.bell(o, 0, 0.9, 220, 1.1); synth.bell(o, 0, 0.4, 554, 0.7); }],
    offer: [2, 0.42, (o) => { [0, 0.16].forEach((t) => synth.wood(o, t, 0.9, 260)); synth.bell(o, 0.42, 0.35, 1320, 0.3); synth.bow(o, 0.5, NOTE[5], 0.5, 0.5); synth.bow(o, 0.95, NOTE[6], 0.85, 0.5); synth.valley(o, 0.3); }],
    // How it went
    all: [2.6, 0.5, (o) => { synth.drum(o, 0, 0.9); synth.bow(o, 0, NOTE[5], 0.32, 0.7); synth.bow(o, 0.28, NOTE[8], 0.32, 0.7); synth.bow(o, 0.56, NOTE[10], 1.4, 0.8); strum(o, 0.56, [5, 8, 10, 12, 13], 0.05, 0.55); synth.drum(o, 0.56, 1); synth.valley(o, 0.4); }],
    some: [1.8, 0.42, (o) => { synth.bow(o, 0, NOTE[5], 0.35, 0.6); synth.bow(o, 0.32, NOTE[6], 1, 0.6); synth.pluck(o, 0.32, NOTE[8], 0.5); synth.valley(o, 0.3); }],
    none: [2.2, 0.44, (o) => { synth.bow(o, 0, NOTE[4], 0.5, 0.7); synth.bow(o, 0.46, NOTE[2], 1.4, 0.75, { to: NOTE[0] }); synth.drum(o, 0.46, 0.9, 52); synth.valley(o, 0.4); }],
    up: [1.8, 0.42, (o) => { strum(o, 0, [5, 6, 8, 10], 0.1, 0.8); synth.bow(o, 0.3, NOTE[10], 0.95, 0.35); synth.valley(o, 0.3); }],
    same: [1.4, 0.36, (o) => { strum(o, 0, [5, 8, 5], 0.13, 0.75); synth.valley(o, 0.25); }],
    down: [1.8, 0.4, (o) => { strum(o, 0, [8, 6, 5, 3], 0.13, 0.75, { soft: 0.65 }); synth.bow(o, 0.4, NOTE[0], 1, 0.4); synth.valley(o, 0.3); }],
    right: [1.3, 0.42, (o) => { strum(o, 0, [8, 10, 13], 0.07, 0.8); synth.bell(o, 0.2, 0.45, NOTE[13], 0.35); }],
    goal: [2, 0.46, (o) => { strum(o, 0, [8, 10, 11, 13, 15], 0.07, 0.7); synth.bell(o, 0.36, 0.45, NOTE[15], 0.6); synth.drum(o, 0, 0.6); synth.valley(o, 0.35); }],
    // The last screen: hooves, a tune on the khuur, and throat singing under it
    end_high: [6.4, 0.55, (o) => { gallop(o, 0, 0.9, 0.55); synth.throat(o, 0.7, 73.42, 5.4, 0.55, [[0, 8], [1.2, 9], [1.8, 10], [2.6, 12], [3.6, 10], [4.1, 12]]); [[0.9, 5, 0.4], [1.28, 6, 0.4], [1.66, 8, 0.75], [2.4, 10, 0.4], [2.78, 9, 0.4], [3.16, 8, 0.7], [3.84, 10, 2.1]].forEach(([t, n, d]) => synth.bow(o, t, NOTE[n], d, 0.62)); [0.9, 1.66, 2.4, 3.16, 3.84].forEach((t) => synth.drum(o, t, 0.75)); strum(o, 3.84, [5, 8, 10, 12, 13, 15], 0.07, 0.5); synth.valley(o, 0.45, 1.3); }],
    end_low: [5, 0.5, (o) => { synth.throat(o, 0, 73.42, 4.6, 0.45, [[0, 10], [1.4, 9], [2.6, 8]]); [[0.3, 8, 0.7], [0.95, 6, 0.7], [1.6, 5, 0.9], [2.45, 3, 2]].forEach(([t, n, d]) => synth.bow(o, t, NOTE[n], d, 0.65)); synth.drum(o, 0.3, 0.7); synth.drum(o, 2.45, 0.8); synth.valley(o, 0.45, 1.3); }],
  };
  // Makes one sound as a row of numbers between -1 and 1. Loudness is set by the loudest stretch, without the deep bass that phones can't play, so that all of them match.
  function makeSound(name) {
    const [secs, loud, draw] = SOUNDS[name], o = new Float32Array(Math.ceil(secs * SOUND_RATE)); synth.begin(name); draw(o);
    let mean = 0; for (const v of o) mean += v; mean /= o.length;
    const win = Math.floor(SOUND_RATE * 0.05); let most = 0, sum = 0, peak = 0, deep = 0; const fade = Math.min(o.length, SOUND_RATE * 0.08);
    for (let i = 0; i < o.length; i++) { o[i] = (o[i] - mean) * Math.min(1, (o.length - i) / fade); peak = Math.max(peak, Math.abs(o[i])); deep += (o[i] - deep) * 0.035; sum += (o[i] - deep) ** 2; if (i % win === win - 1) { most = Math.max(most, sum / win); sum = 0; } }
    const k = Math.min(loud * 0.5 / Math.sqrt(most || 1), 0.92 / (peak || 1)); for (let i = 0; i < o.length; i++) o[i] *= k;
    return o;
  }
  return { SOUNDS, makeSound, SOUND_RATE };
}
const { SOUNDS, makeSound, SOUND_RATE } = soundWorkshop();
// Which sound goes with which problem, and with which project. Anything not named here gets the plain one.
const NEWS_SOUND = { dzud: 'wind', dust: 'wind', drought: 'wind', flood: 'water', thaw: 'water', river: 'water', fire: 'fire', blackout: 'dark', cyber: 'dark', crash: 'fall', prices: 'fall', border: 'road', fuel: 'road', fmd: 'care', measles: 'care', strike: 'crowd', youth: 'crowd', scandal: 'crowd' };
const BUILD_SOUND = Object.fromEntries(Object.entries({
  factory: 'cashmere copper meat refinery battery brand techpark', rail: 'rail coldtrain port satellite', wind: 'wind', power: 'solar grid heating emongolia cyber', land: 'pasture park farm restore tourism', water: 'water reservoir',
  people: 'schools culture hospital kinder sports script research diaspora missions startup loans exchange fund',
}).flatMap(([k, ids]) => ids.split(' ').map((id) => [id, k])));

// ---------- Playing them ----------
function makeSpeaker(isOff) {
  let ctx, out, big = null, count = 0; const ready = {};
  const keep = (name, o) => { const b = ctx.createBuffer(1, o.length, SOUND_RATE); b.copyToChannel(o, 0); return ready[name] = b; };
  const load = (name) => ready[name] || keep(name, makeSound(name));
  // A helper thread makes the rest beforehand, so the game never waits for a sound. Without one, each sound is made when it is first needed.
  function prepare() {
    try {
      const link = URL.createObjectURL(new Blob([`const { SOUNDS, makeSound } = (${soundWorkshop})(); for (const name in SOUNDS) { const o = makeSound(name); postMessage([name, o], [o.buffer]); } close();`], { type: 'text/javascript' }));
      const helper = new Worker(link); helper.onmessage = (e) => { if (!ready[e.data[0]]) keep(...e.data); }; helper.onerror = (e) => { e.preventDefault(); helper.terminate(); };
    } catch { /* not allowed here */ }
  }
  const quiet = (secs = 0.18) => { if (!big) return; const { gain, node } = big; big = null; gain.gain.setTargetAtTime(0, ctx.currentTime, secs / 3); node.stop(ctx.currentTime + secs * 2); };
  // Long sounds take turns: a new one fades the old one out. Small ones play on top.
  function play(name) {
    count += 1;
    if (isOff() || !SOUNDS[name]) return;
    try {
      if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; const master = ctx.createGain(); master.gain.value = 0.8; out.connect(master).connect(ctx.destination); setTimeout(prepare, 300); }
      if (ctx.state !== 'running') ctx.resume();
      const node = ctx.createBufferSource(), gain = ctx.createGain(), long = SOUNDS[name][0] > 1.75;
      node.buffer = load(name); if (!long) node.playbackRate.value = 0.985 + Math.random() * 0.03; // never exactly the same twice
      node.connect(gain).connect(out); if (long) { quiet(); big = { node, gain }; node.onended = () => { if (big && big.node === node) big = null; }; }
      node.start();
    } catch { /* no sound on this device */ }
  }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return { play, quiet, count: () => count };
}
