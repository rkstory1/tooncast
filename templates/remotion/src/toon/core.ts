// Toon kit core: easing, keyframes, seeded noise, palette. Everything is frame based (30 fps).
export const FPS = 30;
export const W = 1920, H = 1080;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const s2f = (s: number) => Math.round(s * FPS);

export type Ease = (t: number) => number;
export const E = {
  lin: (t: number) => t,
  in: (t: number) => t * t * t,
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  out5: (t: number) => 1 - Math.pow(1 - t, 5),
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  // overshoot and settle: the classic cartoon "pop"
  back: (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  backBig: (t: number) => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  // anticipation: dips the other way first
  antic: (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return c3 * t * t * t - c1 * t * t; },
  anticBack: (t: number) => { const c2 = 1.70158 * 1.525; return t < 0.5 ? (Math.pow(2 * t, 2) * ((c2 + 1) * 2 * t - c2)) / 2 : (Math.pow(2 * t - 2, 2) * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2; },
  elastic: (t: number) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  bounce: (t: number) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
  step: (t: number) => (t < 1 ? 0 : 1),
};

// Keyframes: [[frame, value, ease?], ...]; the ease on a key shapes the move that ARRIVES at it.
export type Key = [number, number, Ease?];
export function kf(f: number, keys: Key[], def: Ease = E.inOut): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [f0, v0] = keys[i - 1], [f1, v1, e] = keys[i];
      return lerp(v0, v1, (e || def)(clamp((f - f0) / Math.max(1e-6, f1 - f0))));
    }
  }
  return keys[keys.length - 1][1];
}
// 0 -> 1 between two frames
export const ramp = (f: number, a: number, b: number, e: Ease = E.inOut) => e(clamp((f - a) / Math.max(1e-6, b - a)));
// pop in at frame a (scale 0 -> 1 with overshoot)
export const pop = (f: number, a: number, d = 12) => (f < a ? 0 : E.back(clamp((f - a) / d)));

// Pose keyframes: numeric fields interpolate, missing fields carry over from the earlier key.
export type P = Record<string, number>;
export type PKey = [number, P, Ease?];
export function kfPose(f: number, keys: PKey[], def: Ease = E.inOut): P {
  const filled: PKey[] = []; let acc: P = {};
  for (const [t, p, e] of keys) { acc = { ...acc, ...p }; filled.push([t, acc, e]); }
  if (f <= filled[0][0]) return filled[0][1];
  for (let i = 1; i < filled.length; i++) {
    if (f <= filled[i][0]) {
      const [f0, p0] = filled[i - 1], [f1, p1, e] = filled[i];
      const t = (e || def)(clamp((f - f0) / Math.max(1e-6, f1 - f0)));
      const out: P = {};
      for (const k of Object.keys(p1)) out[k] = lerp(p0[k] ?? p1[k], p1[k], t);
      return out;
    }
  }
  return filled[filled.length - 1][1];
}

// deterministic random
export const rnd = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// smooth 1D noise, -1..1
export const noise = (t: number, seed = 0) => {
  const i = Math.floor(t), fr = t - i, u = fr * fr * (3 - 2 * fr);
  return lerp(rnd(i + seed * 57.3), rnd(i + 1 + seed * 57.3), u) * 2 - 1;
};
// soft follow-through: a value that lags and overshoots (cheap spring), driven by a function of frame
export const wiggle = (f: number, hz: number, amp: number, seed = 0) => noise((f / FPS) * hz, seed) * amp;

export const INK = '#1B1A26';
export const C = {
  ink: INK,
  paper: '#F4EFE6',
  night: '#141826', navy: '#1E2740', slate: '#2C3550', steel: '#46506E', fog: '#8E97B0', mist: '#C9CFDD',
  wall: '#3A4463', wallWarm: '#5B4B55',
  gold: '#F2B631', goldDark: '#C98A12', amber: '#FFD36B',
  red: '#E5484D', redDark: '#B02A37', green: '#3DBE6C', greenDark: '#23874A',
  sky: '#7CC4F5', blue: '#3B82F6', blueDark: '#2456B8', teal: '#2BB3A3', violet: '#7C6CF0', pink: '#F58CA8',
  cream: '#FFF4DC', wood: '#8A5A3C', woodDark: '#5E3B27', woodLight: '#B37A52',
  skinA: '#FFE3C8', skinB: '#F2C19B', skinC: '#C98B62', skinD: '#8B5A3C',
  white: '#FFFFFF', black: '#0C0C12',
};
// darken / lighten a hex colour
export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
}
