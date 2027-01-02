// SOUND EFFECTS. Every sound is made here by the page itself, so there are no recordings to load or license.
// The aim is the sound of a serious news program or documentary: short muted clicks for the hand, real places and
// machines for events, and a few slow piano and string notes for the big moments. No jingles, no animal noises.
// To change a sound, change its line in SOUNDS. To change where it plays, look for play('name') in ui.js.
// All of this sits in one function, because a helper thread runs a copy of it (see makeSpeaker).
function soundWorkshop() {
  const SOUND_RATE = 32000;
  // Notes by name, low to high. Everything stays in D, mostly low.
  const N = { D1: 36.71, A1: 55, Bb1: 58.27, C2: 65.41, D2: 73.42, F2: 87.31, G2: 98, A2: 110, Bb2: 116.54, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220, Bb3: 233.08, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.26 };

  // ---------- The instruments. Each one adds itself to o, a row of numbers, starting at a time in seconds ----------
  const synth = (() => {
    const R = SOUND_RATE, TAU = Math.PI * 2, T = 2048;
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1; // the same "random" every time
    const span = (o, at, secs) => { const start = Math.floor(at * R); return [start, Math.min(o.length - start, Math.floor(secs * R))]; };
    const smooth = (x) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
    // A value that moves along a list of [time, value].
    const along = (list, s) => { let i = 1; while (i < list.length - 1 && s > list[i][0]) i++; const [a, x] = list[i - 1], [b, y] = list[i]; return x + (y - x) * Math.max(0, Math.min(1, (s - a) / (b - a))); };
    // Something solid that is touched or put down: a few low tones that stop at once, and a dull bit of noise.
    function hit(o, at, gain, tones, noise = 0, dark = 0.2, noiseTime = 0.01) {
      const [start, len] = span(o, at, Math.max(noise ? noiseTime : 0, ...tones.map((x) => x[2])) * 7), ph = tones.map(() => 0); let low = 0, low2 = 0;
      for (let i = 0; i < len; i++) {
        const s = i / R; let v = 0;
        tones.forEach(([f, a, time, drop = 0], k) => { ph[k] += f * (1 + drop * Math.exp(-s / 0.03)) / R; v += Math.sin(TAU * ph[k]) * a * Math.exp(-s / time); });
        if (noise) { low += (rnd() - low) * dark; low2 += (low - low2) * dark; v += low2 * noise * Math.exp(-s / noiseTime); }
        o[start + i] += v * gain * Math.min(1, i / 40);
      }
    }
    // A click under the finger. f: how high it sits.
    const click = (o, at, f = 300, gain = 1) => hit(o, at, gain, [[f, 0.55, 0.011, 0.35], [f * 2.31, 0.16, 0.006], [f * 0.5, 0.4, 0.016]], 2.2, 0.45, 0.0045);
    // A heavy thing set down in a big room. The bend at the end lets small speakers hear it too.
    function thud(o, at, gain = 1, f = 52, long = 0.3) {
      const [start, len] = span(o, at, long * 6); let ph = 0, low = 0, low2 = 0;
      for (let i = 0; i < len; i++) {
        const s = i / R; ph += f * (1 + 1.3 * Math.exp(-s / 0.045)) / R; low += (rnd() - low) * 0.09; low2 += (low - low2) * 0.09;
        o[start + i] += Math.tanh((Math.sin(TAU * ph) * Math.exp(-s / long) + Math.sin(TAU * ph * 5.1) * 0.22 * Math.exp(-s / (0.012 + long * 0.12)) + low2 * 3.4 * Math.exp(-s / (long * 0.35))) * 1.7) * 0.6 * gain * Math.min(1, i / 60);
      }
    }
    // A piano with felt on its hammers: soft, dark, and it rings for a long time.
    function piano(o, at, f, gain = 1, ring = 1.6) {
      const [start, len] = span(o, at, ring * 2.6), top = Math.min(12, Math.floor(R * 0.4 / f)), warm = 1500 + f * 1.6;
      for (let h = 1; h <= top; h++) {
        const hz = f * h * Math.sqrt(1 + 0.00035 * h * h), amp = Math.exp(-(hz - f) / warm) / Math.pow(h, 0.75) * (h === 7 ? 0.4 : 1), time = ring / (1 + 0.42 * (h - 1)), off = h * 1.3;
        const a = TAU * hz / R, b = TAU * hz * 1.0011 / R; // two strings, very slightly apart
        for (let i = 0; i < len; i++) { const s = i / R, e = Math.exp(-s / time); if (e < 0.0006) break; o[start + i] += (Math.sin(a * i + off) * 0.6 + Math.sin(b * i + off) * 0.4) * amp * e * gain * 0.5 * smooth(s / 0.007); }
      }
      hit(o, at, gain * 0.35, [[95, 0.5, 0.03]], 1.6, 0.1, 0.02);
    }
    // A group of low strings. They come in slowly and open up. notes: hertz. bright: how much edge they have.
    function strings(o, at, notes, secs, gain = 1, { attack = 0.6, release = 0.8, bright = 700 } = {}) {
      const [start, len] = span(o, at, secs);
      for (const f of notes) {
        const soft = new Float32Array(T), open = new Float32Array(T);
        for (let h = 1; h <= Math.min(40, Math.floor(R * 0.42 / f)); h++) { const x = h * f, a = Math.exp(-x / (bright * 0.7)) / Math.sqrt(h), b = Math.exp(-x / (bright * 1.5)) / Math.sqrt(h); for (let i = 0; i < T; i++) { const v = Math.sin(TAU * h * i / T + h * h * 0.9); soft[i] += v * a; open[i] += v * b; } }
        for (let k = 0; k < 4; k++) {
          const tune = 1 + [-0.0035, -0.0012, 0.0014, 0.0038][k], rate = 4.3 + k * 0.37, lag = k * 0.05, turn = (rnd() + 1) * T; let ph = turn;
          for (let i = 0; i < len; i++) {
            const s = i / R; if (i % 8 === 0) synth0 = 1 + 0.0022 * Math.sin(TAU * rate * s + k * 2) * Math.min(1, s / 0.8);
            ph += f * tune * synth0 * T / R; const q = Math.floor(ph) % T, env = smooth((s - lag) / attack) * smooth((secs - s) / release);
            o[start + i] += (soft[q] + (open[q] - soft[q]) * env) * env * gain * 0.16;
          }
        }
      }
    }
    let synth0 = 1;
    // Air: noise with a moving pitch. path and loud are lists of [time, value]. narrow: small is a whistle, big is a rush.
    function air(o, at, path, loud, narrow = 0.8) {
      const [start, len] = span(o, at, loud[loud.length - 1][0]); let low = 0, band = 0, f = 0, g = 0;
      for (let i = 0; i < len; i++) {
        if (i % 32 === 0) { const s = i / R; f = 2 * Math.sin(Math.PI * Math.min(along(path, s), R / 7) / R); g = along(loud, s); }
        low += f * band; const high = rnd() - low - narrow * band; band += f * high; o[start + i] += band * g * Math.sqrt(narrow);
      }
    }
    // An electric machine: the mains tone and its overtones. from and to: 1 is full speed.
    function hum(o, at, secs, gain, from = 1, to = 1, base = 50) {
      const [start, len] = span(o, at, secs), parts = [[2, 1], [3, 0.24], [4, 0.6], [6, 0.5], [8, 0.4], [12, 0.3], [16, 0.14]]; let ph = 0;
      for (let i = 0; i < len; i++) { const s = i / R, k = from + (to - from) * smooth(s / secs); ph += base * k / R; let v = 0; for (const [h, a] of parts) v += Math.sin(TAU * ph * h + h) * a; o[start + i] += v * gain * 0.4 * smooth(s / 0.08) * smooth((secs - s) / 0.25) * (0.35 + 0.65 * k); }
    }
    // A big diesel engine, heard from outside.
    function engine(o, at, secs, gain, from = 13, to = 13) {
      const [start, len] = span(o, at, secs); let ph = 0, low = 0, low2 = 0;
      for (let i = 0; i < len; i++) { const s = i / R; ph += (from + (to - from) * smooth(s / secs)) / R; const p = ph % 1, beat = Math.exp(-p * 7) * (Math.floor(ph) % 3 ? 1 : 1.25); low += (rnd() - low) * 0.16; low2 += (low - low2) * 0.12; o[start + i] += Math.tanh((low2 * 5 * (0.35 + beat) + Math.sin(TAU * ph * 5) * 0.3 * beat + Math.sin(TAU * ph * 8) * 0.16) * 1.4) * gain * 0.6 * smooth(s / 0.3) * smooth((secs - s) / 0.6); }
    }
    // Many people talking at once, far away, so no word can be made out.
    function crowd(o, at, secs, gain, people = 14) {
      const [start, len] = span(o, at, secs), mix = new Float32Array(len);
      for (let p = 0; p < people; p++) {
        const pitch = 95 + (p * 61) % 125, pace = 3.1 + (p * 0.37) % 1.9; let ph = 0, l1 = 0, b1 = 0, l2 = 0, b2 = 0, open = 0, want = 0, f1 = 500, f2 = 1300, next = 0, tone = 1;
        for (let i = 0; i < len; i++) {
          if (i >= next) { next = i + R / pace * (0.6 + 0.4 * (rnd() + 1)); want = rnd() > -0.45 ? 0.6 + 0.4 * rnd() : 0; f1 = 380 + 190 * (rnd() + 1); f2 = 950 + 480 * (rnd() + 1); tone = 1 + 0.12 * rnd(); }
          open += (want - open) * 0.0011; ph += pitch * tone / R; const src = (1 - 2 * (ph % 1)) * 0.6 + rnd() * 0.12;
          const a = TAU * f1 / R, b = TAU * f2 / R; l1 += a * b1; b1 += a * (src - l1 - 0.28 * b1); l2 += b * b2; b2 += b * (src - l2 - 0.22 * b2); mix[i] += (b1 + b2 * 0.45) * open;
        }
      }
      let low = 0; for (let i = 0; i < len; i++) { const s = i / R; low += (mix[i] - low) * 0.3; o[start + i] += low * gain * 0.2 * smooth(s / 0.7) * smooth((secs - s) / 0.9); }
    }
    // Paper and pen.
    const paper = (o, at, gain = 1, secs = 0.16) => air(o, at, [[0, 1500], [secs * 0.5, 2600], [secs, 1700]], [[0, 0], [secs * 0.2, gain * 0.5], [secs * 0.45, gain * 0.2], [secs * 0.65, gain * 0.4], [secs, 0]], 1.2);
    const stamp = (o, at, gain = 1) => { thud(o, at, gain * 0.8, 88, 0.05); hit(o, at, gain, [[170, 0.6, 0.02], [390, 0.2, 0.01]], 2.4, 0.3, 0.012); };
    return { hit, click, thud, piano, strings, air, hum, engine, crowd, paper, stamp, begin: (name) => { seed = 7; for (const c of name) seed = (seed * 31 + c.charCodeAt(0)) % 2147483646 + 1; } };
  })();

  // ---------- The sounds: [seconds, how loud from 0 to 1, how much of the room is heard, how to make it] ----------
  const { click, thud, piano, strings, air, hum, engine, crowd, paper, stamp, hit } = synth;
  const keys = (o, at, notes, gain = 1, ring = 1.6, gap = 0.012) => notes.forEach((n, i) => piano(o, at + i * gap, N[n], gain * (i ? 0.75 : 1), ring));
  const bed = (o, at, notes, secs, gain = 1, more) => strings(o, at, notes.map((n) => N[n]), secs, gain, more);
  const SOUNDS = {
    // Small ones, for the hand. Quiet and dry: they are heard hundreds of times
    tap: [0.1, 0.11, 0, (o) => click(o, 0, 300)],
    open: [0.2, 0.115, 0.05, (o) => { click(o, 0, 250, 0.9); air(o, 0, [[0, 380], [0.14, 820]], [[0, 0], [0.04, 0.22], [0.16, 0]], 1.2); }],
    close: [0.18, 0.1, 0.05, (o) => { click(o, 0, 205, 0.9); air(o, 0, [[0, 760], [0.12, 340]], [[0, 0], [0.02, 0.2], [0.14, 0]], 1.2); }],
    pick: [0.14, 0.14, 0.04, (o) => { click(o, 0, 350); hit(o, 0, 0.35, [[N.A3, 0.8, 0.03]]); }],
    pick2: [0.14, 0.14, 0.04, (o) => { click(o, 0, 390); hit(o, 0, 0.35, [[N.C4, 0.8, 0.03]]); }],
    drop: [0.16, 0.115, 0.04, (o) => { click(o, 0, 190); hit(o, 0, 0.35, [[N.D3, 0.8, 0.03]]); }],
    no: [0.32, 0.15, 0.1, (o) => { thud(o, 0, 0.8, 74, 0.06); thud(o, 0.12, 0.65, 66, 0.07); }],
    coins: [0.26, 0.13, 0.04, (o) => { click(o, 0, 330, 0.8); click(o, 0.075, 280, 1); paper(o, 0.02, 0.25, 0.14); }],
    crew: [0.5, 0.15, 0.12, (o) => { thud(o, 0, 0.8, 82, 0.06); thud(o, 0.17, 0.6, 76, 0.06); hit(o, 0.17, 0.25, [[640, 0.4, 0.03], [990, 0.25, 0.02]], 0.8, 0.3, 0.01); }],
    law: [0.45, 0.17, 0.14, (o) => { paper(o, 0, 0.3, 0.12); stamp(o, 0.12); }],
    sign: [0.95, 0.17, 0.12, (o) => { [[0, 0.13], [0.15, 0.09], [0.26, 0.2]].forEach(([t, d], i) => air(o, t, [[0, 2300], [d * 0.5, 3000 - i * 200], [d, 2200]], [[0, 0], [d * 0.3, 0.3], [d * 0.8, 0.22], [d, 0]], 0.9)); stamp(o, 0.6); }],
    better: [1.3, 0.15, 0.3, (o) => { thud(o, 0, 0.3, 80, 0.06); keys(o, 0.05, ['D3', 'A3'], 0.8, 0.7); }],
    // Building. You hear the place or the machine, not a tune
    build: [0.9, 0.17, 0.22, (o) => { thud(o, 0, 1, 60, 0.13); hit(o, 0.02, 0.25, [[310, 0.5, 0.04], [522, 0.3, 0.03]], 1.4, 0.2, 0.03); thud(o, 0.3, 0.5, 70, 0.07); }],
    build_factory: [1.7, 0.19, 0.3, (o) => { thud(o, 0, 1, 56, 0.14); hit(o, 0.01, 0.35, [[212, 0.6, 0.12], [347, 0.4, 0.09], [561, 0.25, 0.05]], 1, 0.2, 0.02); engine(o, 0.1, 1.55, 0.7, 9, 15); air(o, 0.45, [[0, 1500], [0.7, 900]], [[0, 0], [0.08, 0.2], [0.8, 0]], 1.2); }],
    build_rail: [1.9, 0.19, 0.3, (o) => { engine(o, 0, 1.85, 0.5, 11, 14); [0.12, 0.27, 0.86, 1.01].forEach((t, i) => { thud(o, t, i > 1 ? 0.55 : 0.8, 92, 0.045); hit(o, t, 0.3, [[410, 0.4, 0.03], [688, 0.25, 0.02]], 1.2, 0.28, 0.012); }); }],
    build_wind: [1.9, 0.2, 0.3, (o) => { [0, 0.55, 1.1].forEach((t) => air(o, t, [[0, 210], [0.3, 460], [0.7, 220]], [[0, 0], [0.3, 0.8], [0.75, 0]], 0.9)); air(o, 0, [[0, 160], [1.8, 190]], [[0, 0], [0.4, 0.4], [1.8, 0]], 1.2); }],
    build_power: [1.6, 0.17, 0.22, (o) => { stamp(o, 0, 0.7); hum(o, 0.06, 1.5, 0.9, 0.55, 1); }],
    build_land: [1.9, 0.17, 0.25, (o) => { air(o, 0, [[0, 500], [0.8, 1150], [1.8, 520]], [[0, 0], [0.6, 0.45], [1.1, 0.3], [1.85, 0]], 1.4); air(o, 0.1, [[0, 220], [1.7, 260]], [[0, 0], [0.7, 0.4], [1.7, 0]], 1.2); }],
    build_water: [1.9, 0.19, 0.25, (o) => { air(o, 0, [[0, 420], [0.5, 700], [1, 540], [1.8, 460]], [[0, 0], [0.35, 0.7], [1.2, 0.5], [1.85, 0]], 1.3); air(o, 0, [[0, 1500], [0.4, 2100], [0.8, 1600], [1.3, 2000], [1.8, 1500]], [[0, 0], [0.4, 0.14], [0.75, 0.08], [1.1, 0.13], [1.85, 0]], 1.1); }],
    build_people: [1.8, 0.2, 0.3, (o) => { crowd(o, 0, 1.75, 0.7, 9); keys(o, 0.1, ['D3', 'A3'], 0.5, 0.8); }],
    // The road through the years: strings that rise under a slow, steady pulse
    ride: [2.9, 0.2, 0.4, (o) => { [0, 0.72, 1.44, 2.16].forEach((t, i) => thud(o, t, 0.45 + i * 0.12, 54, 0.12)); bed(o, 0, ['D2', 'A2', 'D3', 'E3'], 2.85, 0.9, { attack: 1.9, release: 0.7, bright: 900 }); air(o, 0, [[0, 240], [1.9, 700], [2.8, 320]], [[0, 0], [1.9, 0.3], [2.8, 0]], 1); }],
    start: [4.6, 0.27, 0.6, (o) => { thud(o, 0, 1, 44, 0.42); bed(o, 0.05, ['D2', 'A2', 'D3', 'A3'], 4.4, 0.9, { attack: 1.1, release: 1.8, bright: 800 }); keys(o, 0.5, ['D4'], 0.55, 1.8); keys(o, 1.35, ['A3', 'E4'], 0.5, 1.8); keys(o, 2.2, ['D3', 'F4'], 0.5, 1.6); }],
    promise: [2.2, 0.21, 0.5, (o) => { thud(o, 0, 0.9, 50, 0.24); keys(o, 0.06, ['D2', 'A2', 'D3', 'F3'], 0.7, 1.3); }],
    // The news of this turn: what happened, over low strings
    news: [2.8, 0.23, 0.5, (o) => { thud(o, 0, 1, 46, 0.32); keys(o, 0, ['D2', 'A2'], 0.7, 1.6); bed(o, 0.15, ['D3', 'F3', 'A3'], 2.5, 0.6, { attack: 0.8, release: 1.2 }); }],
    news_wind: [3.6, 0.25, 0.35, (o) => { air(o, 0, [[0, 260], [0.8, 620], [1.5, 380], [2.3, 760], [3.5, 280]], [[0, 0], [0.8, 0.9], [1.5, 0.5], [2.3, 0.95], [3.55, 0]], 0.42); air(o, 0, [[0, 140], [3.5, 170]], [[0, 0], [0.6, 0.9], [3.5, 0]], 1.2); air(o, 0.2, [[0, 1500], [3.2, 1300]], [[0, 0], [0.8, 0.12], [1.5, 0.05], [2.2, 0.14], [3.3, 0]], 1.4); bed(o, 0.4, ['D2', 'A2'], 3, 0.5, { attack: 1.2, release: 1.4, bright: 500 }); }],
    news_water: [3.4, 0.24, 0.35, (o) => { air(o, 0, [[0, 200], [1, 430], [3.3, 240]], [[0, 0], [0.8, 1], [1.8, 0.75], [3.35, 0]], 1.3); air(o, 0, [[0, 900], [0.7, 1500], [1.6, 1100], [3.3, 900]], [[0, 0], [0.7, 0.24], [1.3, 0.15], [1.9, 0.22], [3.3, 0]], 1.4); thud(o, 0, 0.8, 44, 0.35); bed(o, 0.4, ['D2', 'A2'], 2.8, 0.45, { attack: 1.1, release: 1.3, bright: 500 }); }],
    news_fire: [3.2, 0.24, 0.3, (o) => { air(o, 0, [[0, 170], [1.4, 300], [3.1, 200]], [[0, 0], [0.7, 1], [2, 0.8], [3.15, 0]], 1.3); air(o, 0, [[0, 700], [3.1, 850]], [[0, 0], [0.8, 0.2], [3.1, 0]], 1.4); for (let i = 0; i < 34; i++) hit(o, 0.15 + ((i * 0.6180339) % 1) * 2.7, 0.14 + ((i * 7) % 5) * 0.07, [[700 + (i * 397) % 900, 0.25, 0.003]], 2.4, 0.4, 0.004); bed(o, 0.4, ['D2', 'Bb2'], 2.7, 0.4, { attack: 1.1, release: 1.2, bright: 500 }); }],
    news_dark: [3, 0.22, 0.4, (o) => { hum(o, 0, 0.75, 0.8, 1, 1); stamp(o, 0.62, 1.1); hum(o, 0.64, 1.3, 0.75, 1, 0.12); bed(o, 1.2, ['D2', 'A2'], 1.75, 0.4, { attack: 0.8, release: 0.8, bright: 400 }); }],
    news_fall: [3.2, 0.22, 0.5, (o) => { thud(o, 0, 0.9, 44, 0.35); bed(o, 0, ['F3', 'A3'], 1.2, 0.6, { attack: 0.25, release: 0.5 }); bed(o, 0.8, ['E3', 'G3'], 1.2, 0.6, { attack: 0.35, release: 0.5 }); bed(o, 1.6, ['D2', 'A2', 'D3', 'F3'], 1.55, 0.7, { attack: 0.35, release: 1 }); }],
    news_road: [3.2, 0.23, 0.35, (o) => { engine(o, 0, 2, 0.95, 15, 9); air(o, 1.7, [[0, 1700], [0.5, 1000]], [[0, 0], [0.03, 0.3], [0.5, 0]], 1.3); bed(o, 1.3, ['D2', 'A2', 'D3'], 1.85, 0.5, { attack: 0.7, release: 1, bright: 500 }); }],
    news_care: [3.2, 0.21, 0.55, (o) => { bed(o, 0, ['D3', 'F3', 'C4'], 3.1, 0.55, { attack: 1, release: 1.4, bright: 600 }); keys(o, 0.1, ['D3'], 0.7, 1.5); keys(o, 1, ['A3', 'C4'], 0.55, 1.5); }],
    news_crowd: [3.4, 0.23, 0.35, (o) => { crowd(o, 0, 3.35, 1, 18); thud(o, 0, 0.6, 48, 0.3); bed(o, 0.5, ['D2', 'A2'], 2.7, 0.35, { attack: 1.1, release: 1.2, bright: 450 }); }],
    news_good: [3, 0.21, 0.55, (o) => { bed(o, 0, ['F2', 'C3', 'A3'], 2.9, 0.6, { attack: 0.8, release: 1.3, bright: 750 }); keys(o, 0.1, ['F3', 'C4'], 0.6, 1.5); keys(o, 0.85, ['G4'], 0.35, 1.5); }],
    // A phone that shakes on a wooden desk
    phone: [1.9, 0.2, 0.12, (o) => { [0, 0.9].forEach((t) => { hum(o, t, 0.55, 1, 1, 1, 82); for (let i = 0; i < 14; i++) hit(o, t + 0.05 + i * 0.034, 0.18, [[230, 0.6, 0.008]], 1.4, 0.25, 0.005); }); }],
    found: [1.9, 0.16, 0.5, (o) => { keys(o, 0, ['A3'], 0.7, 1.1); keys(o, 0.24, ['E4'], 0.5, 1.2); }],
    offer: [2.8, 0.2, 0.5, (o) => { stamp(o, 0, 0.25); keys(o, 0.05, ['G2', 'D3', 'C4'], 0.7, 1.5); bed(o, 0.2, ['G2', 'D3', 'G3'], 2.5, 0.5, { attack: 0.8, release: 1.2 }); }],
    // What answers a tap on the map
    train: [1.7, 0.17, 0.35, (o) => { engine(o, 0, 1.6, 0.8, 12, 15); [0.2, 0.34, 0.95, 1.09].forEach((t) => { thud(o, t, 0.5, 92, 0.045); hit(o, t, 0.25, [[410, 0.4, 0.03]], 1.2, 0.28, 0.012); }); }],
    herd: [1.3, 0.14, 0.2, (o) => { air(o, 0, [[0, 520], [0.6, 1100], [1.2, 560]], [[0, 0], [0.4, 0.4], [1.25, 0]], 1.4); [0.12, 0.31, 0.42, 0.66].forEach((t, i) => thud(o, t, 0.28 + (i % 2) * 0.08, 96, 0.025)); }],
    bell: [3.4, 0.16, 0.5, (o) => { hit(o, 0, 0.8, [[N.D2, 0.5, 1.1], [N.D3, 0.7, 0.9], [349, 0.34, 0.6], [441, 0.2, 0.42], [590, 0.13, 0.28]], 0.8, 0.12, 0.012); }],
    // How it went
    all: [3, 0.24, 0.55, (o) => { thud(o, 0, 0.7, 50, 0.24); keys(o, 0, ['F2', 'C3', 'A3'], 0.75, 1.6); bed(o, 0.1, ['F2', 'C3', 'F3', 'A3'], 2.8, 0.7, { attack: 0.6, release: 1.3, bright: 850 }); keys(o, 0.55, ['C4', 'E4'], 0.45, 1.5); }],
    some: [2.4, 0.19, 0.5, (o) => { keys(o, 0, ['D3', 'G3'], 0.75, 1.4); bed(o, 0.1, ['G2', 'D3'], 2.2, 0.45, { attack: 0.7, release: 1.1 }); }],
    none: [2.8, 0.21, 0.5, (o) => { thud(o, 0, 0.9, 44, 0.32); keys(o, 0, ['Bb1', 'D3', 'F3'], 0.7, 1.6); bed(o, 0.2, ['Bb1', 'F2', 'D3'], 2.5, 0.55, { attack: 0.8, release: 1.2, bright: 500 }); }],
    up: [2.2, 0.18, 0.5, (o) => { keys(o, 0, ['F2', 'C3'], 0.7, 1.3); keys(o, 0.3, ['A3'], 0.5, 1.3); }],
    same: [1.8, 0.16, 0.45, (o) => { keys(o, 0, ['D3', 'A3'], 0.65, 1.1); }],
    down: [2.2, 0.18, 0.5, (o) => { keys(o, 0, ['D2', 'A2'], 0.7, 1.3); keys(o, 0.3, ['F3'], 0.5, 1.3); }],
    right: [1.6, 0.16, 0.4, (o) => { stamp(o, 0, 0.35); keys(o, 0.05, ['A3', 'C4'], 0.65, 1); }],
    goal: [2.6, 0.21, 0.55, (o) => { thud(o, 0, 0.5, 52, 0.2); keys(o, 0, ['F2', 'C3', 'A3'], 0.7, 1.5); keys(o, 0.4, ['C4', 'F4'], 0.45, 1.5); }],
    // The last screen: a slow piece for piano and strings, made up for this game
    end_high: [9, 0.29, 0.6, (o) => { thud(o, 0, 0.8, 44, 0.4); bed(o, 0, ['D2', 'A2', 'F3'], 2.6, 0.7, { attack: 0.8, release: 0.7 }); bed(o, 2, ['Bb1', 'F2', 'D3'], 2.6, 0.75, { attack: 0.6, release: 0.7 }); bed(o, 4, ['C2', 'G2', 'E3'], 2.2, 0.8, { attack: 0.6, release: 0.7, bright: 800 }); bed(o, 5.7, ['F2', 'C3', 'F3', 'A3'], 3.2, 0.95, { attack: 0.6, release: 1.9, bright: 1000 }); [[0.1, 'A3'], [1.1, 'D4'], [2.1, 'F4'], [3.1, 'D4'], [4.1, 'E4'], [5, 'G4']].forEach(([t, n]) => keys(o, t, [n], 0.5, 1.5)); thud(o, 5.8, 0.6, 46, 0.35); keys(o, 5.8, ['F2', 'C3', 'A4'], 0.6, 1.9); }],
    end_low: [7, 0.26, 0.6, (o) => { thud(o, 0, 0.8, 42, 0.4); bed(o, 0, ['D2', 'A2', 'F3'], 2.8, 0.7, { attack: 0.9, release: 0.8, bright: 550 }); bed(o, 2.2, ['Bb1', 'F2', 'D3'], 2.6, 0.7, { attack: 0.7, release: 0.8, bright: 550 }); bed(o, 4.1, ['D2', 'A2', 'D3'], 2.8, 0.65, { attack: 0.7, release: 1.6, bright: 450 }); [[0.3, 'F4'], [1.3, 'E4'], [2.4, 'D4'], [4.2, 'A3']].forEach(([t, n]) => keys(o, t, [n], 0.45, 1.6)); }],
  };
  // Makes one sound as a row of numbers between -1 and 1. The deepest bass is turned down, because it only makes small speakers rattle.
  // Then the loudness is set by the loudest moment, counting what a phone can play more than the bass, so that all of them match.
  function makeSound(name) {
    const [secs, loud, , draw] = SOUNDS[name], o = new Float32Array(Math.ceil(secs * SOUND_RATE)), n = o.length; synth.begin(name); draw(o);
    const win = Math.floor(SOUND_RATE * 0.05), fade = Math.min(n, SOUND_RATE * 0.08); let a = 0, b = 0, deep = 0, most = 0, sum = 0, peak = 0;
    for (let i = 0; i < n; i++) {
      a += (o[i] - a) * 0.021; b += (a - b) * 0.021; o[i] = (o[i] - b * 0.72) * Math.min(1, (n - i) / fade); peak = Math.max(peak, Math.abs(o[i]));
      deep += (o[i] - deep) * 0.05; sum += (o[i] - deep * 0.8) ** 2; if (i % win === win - 1 || i === n - 1) { most = Math.max(most, sum / win); sum = 0; }
    }
    const k = Math.min(loud * 0.5 / Math.sqrt(most || 1), 0.9 / (peak || 1)); for (let i = 0; i < n; i++) o[i] *= k;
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
// The room: what a large quiet hall gives back, a little different on the left and on the right. Made once.
function makeRoom(ctx) {
  const R = ctx.sampleRate, n = Math.floor(R * 2.1), b = ctx.createBuffer(2, n, R); let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  for (let side = 0; side < 2; side++) { const d = b.getChannelData(side), wait = Math.floor(R * (0.017 + side * 0.004)); let low = 0, low2 = 0; for (let i = wait; i < n; i++) { const s = (i - wait) / R, open = (0.05 + 0.4 * Math.exp(-s * 3.2)) * 32000 / R; low += (rnd() - low) * open; low2 += (low - low2) * open; d[i] = low2 * Math.exp(-s * 3.1) * Math.min(1, s / 0.012); } }
  const room = ctx.createConvolver(); room.buffer = b; return room;
}
function makeSpeaker(isOff) {
  let ctx, out, room, big = null, count = 0, wanted = null, busy = false; const rows = {}, ready = {};
  const load = (name) => { if (!ready[name]) { const o = rows[name] || makeSound(name), b = ready[name] = ctx.createBuffer(1, o.length, SOUND_RATE); b.copyToChannel(o, 0); delete rows[name]; } return ready[name]; };
  // A helper thread makes all of them beforehand, so the game never waits for a sound. Without one, each sound is made when it is first needed.
  function prepare() {
    try {
      const link = URL.createObjectURL(new Blob([`const { SOUNDS, makeSound } = (${soundWorkshop})(); for (const name of ['start', ...Object.keys(SOUNDS).filter((x) => x !== 'start')]) { const o = makeSound(name); postMessage([name, o], [o.buffer]); } postMessage([]); close();`], { type: 'text/javascript' }));
      const helper = new Worker(link); busy = true; helper.onerror = (e) => { e.preventDefault(); helper.terminate(); busy = false; };
      helper.onmessage = ({ data: [name, o] }) => { if (!name) { busy = false; return; } if (!ready[name]) rows[name] = o; if (wanted && wanted.name === name) { const late = performance.now() - wanted.when; wanted = null; if (late < 1200) sound(name); } };
    } catch { /* not allowed here */ }
  }
  setTimeout(prepare, 600);
  const quiet = (secs = 0.18) => { if (!big) return; const { gain, node } = big; big = null; gain.gain.setTargetAtTime(0, ctx.currentTime, secs / 3); node.stop(ctx.currentTime + secs * 2); };
  function wakeUp() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 3; out.attack.value = 0.01; out.release.value = 0.3; const master = ctx.createGain(); master.gain.value = 0.8; out.connect(master).connect(ctx.destination); room = makeRoom(ctx); room.connect(out); }
    if (ctx.state !== 'running') ctx.resume();
  }
  // Long sounds take turns: a new one fades the old one out. Small ones play on top.
  function sound(name) {
    const node = ctx.createBufferSource(), gain = ctx.createGain(), [secs, , far] = SOUNDS[name], long = secs > 1.75;
    node.buffer = load(name); if (!long) node.playbackRate.value = 0.99 + Math.random() * 0.02; // never exactly the same twice
    node.connect(gain).connect(out); if (far) { const send = ctx.createGain(); send.gain.value = far; gain.connect(send).connect(room); }
    if (long) { quiet(); big = { node, gain }; node.onended = () => { if (big && big.node === node) big = null; }; }
    node.start();
  }
  function play(name) {
    count += 1;
    if (isOff() || !SOUNDS[name]) return;
    // A long one that the helper is still working on comes a moment later instead of holding up the game.
    try { wakeUp(); if (busy && SOUNDS[name][0] > 1 && !ready[name] && !rows[name]) wanted = { name, when: performance.now() }; else sound(name); } catch { /* no sound on this device */ }
  }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return { play, quiet, count: () => count };
}
