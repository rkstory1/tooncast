// Toon kit stage: scene, multi-plane camera, light, text. One 1920x1080 SVG per scene, so it stays sharp at 4K.
import React, { createContext, useContext } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { loadFont as loadHand } from '@remotion/google-fonts/PatrickHand';
import { loadFont as loadBrush } from '@remotion/google-fonts/CaveatBrush';
import { loadFont as loadMono } from '@remotion/google-fonts/SpaceMono';
import { loadFont as loadSans } from '@remotion/google-fonts/Nunito';
import { C, E, H, INK, W, clamp, lerp, noise, pop, shade } from './core';

export const HAND = loadHand().fontFamily;
export const BRUSH = loadBrush().fontFamily;
export const MONO = loadMono('normal', { weights: ['400', '700'] }).fontFamily;
export const SANS = loadSans('normal', { weights: ['600', '800', '900'] }).fontFamily;

export type CamT = { x: number; y: number; z: number; r: number };
const CamCtx = createContext<CamT>({ x: W / 2, y: H / 2, z: 1, r: 0 });
export const useCam = () => useContext(CamCtx);

// Scene: background colour, shared defs (line boil filters, soft light gradients), camera context, vignette.
export const Scene: React.FC<{ bg?: string; cam?: Partial<CamT>; children: React.ReactNode; vignette?: number; shake?: number }> = ({ bg = C.night, cam = {}, children, vignette = 0.5, shake = 0 }) => {
  const frame = useCurrentFrame();
  const c: CamT = { x: W / 2, y: H / 2, z: 1, r: 0, ...cam };
  if (shake > 0) { c.x += noise(frame * 0.9, 3) * shake; c.y += noise(frame * 0.9, 9) * shake; }
  return (
    <AbsoluteFill style={{ background: bg }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          {[0, 1, 2].map((i) => (
            <filter key={i} id={`boil${i}`} x="-8%" y="-8%" width="116%" height="116%">
              <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed={i * 7 + 2} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
          {[0, 1, 2].map((i) => (
            <filter key={`L${i}`} id={`boilL${i}`} x="-8%" y="-8%" width="116%" height="116%">
              <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed={i * 5 + 3} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
          <radialGradient id="softW"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <radialGradient id="softK"><stop offset="0" stopColor="#000" stopOpacity="1" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          <radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="1" /></radialGradient>
        </defs>
        <CamCtx.Provider value={c}>{children}</CamCtx.Provider>
        {vignette > 0 && <rect x={0} y={0} width={W} height={H} fill="url(#vig)" opacity={vignette} style={{ pointerEvents: 'none' }} />}
      </svg>
    </AbsoluteFill>
  );
};

// Plane: a layer at a depth. depth 1 = the focal plane (moves fully with the camera); bigger = farther (moves less);
// smaller than 1 = foreground (moves more). blur in px for out-of-focus planes.
export const Plane: React.FC<{ depth?: number; blur?: number; children: React.ReactNode; opacity?: number }> = ({ depth = 1, blur = 0, children, opacity = 1 }) => {
  const c = useCam();
  const k = 1 / depth, z = 1 + (c.z - 1) * k;
  const tx = W / 2 - (W / 2 + (c.x - W / 2) * k) * z, ty = H / 2 - (H / 2 + (c.y - H / 2) * k) * z;
  return (
    <g transform={`rotate(${c.r * k} ${W / 2} ${H / 2}) translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${z.toFixed(4)})`} opacity={opacity} style={blur ? { filter: `blur(${blur}px)` } : undefined}>
      {children}
    </g>
  );
};
// HUD: not moved by the camera
export const Hud: React.FC<{ children: React.ReactNode }> = ({ children }) => <g>{children}</g>;

// soft light pool or glow
export const Spot: React.FC<{ x: number; y: number; rx: number; ry?: number; color?: string; o?: number; blend?: string }> = ({ x, y, rx, ry, color, o = 0.25, blend }) => {
  const id = color ? `g${color.replace('#', '')}` : 'softW';
  return (
    <g style={blend ? { mixBlendMode: blend as any } : undefined}>
      {color && <defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity="1" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient></defs>}
      <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx} fill={`url(#${id})`} opacity={o} />
    </g>
  );
};
export const Shade: React.FC<{ x: number; y: number; rx: number; ry?: number; o?: number }> = ({ x, y, rx, ry, o = 0.3 }) => <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx} fill="url(#softK)" opacity={o} />;
// a cone of light (lamp, screen)
export const Cone: React.FC<{ x: number; y: number; w0: number; w1: number; h: number; color?: string; o?: number; rot?: number }> = ({ x, y, w0, w1, h, color = '#FFF2C4', o = 0.16, rot = 0 }) => {
  const id = `cone${color.replace('#', '')}${Math.round(h)}`;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity="1" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`M${-w0 / 2},0 L${w0 / 2},0 L${w1 / 2},${h} L${-w1 / 2},${h} Z`} fill={`url(#${id})`} opacity={o} />
    </g>
  );
};

// Hand-lettered text
export const Txt: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; font?: string; weight?: number | string; children: React.ReactNode; rot?: number; stroke?: string; sw?: number; opacity?: number; ls?: number }> = ({ x, y, size = 44, fill = '#fff', anchor = 'middle', font = HAND, weight = 400, children, rot = 0, stroke, sw = 0, opacity = 1, ls = 0 }) => (
  <text x={x} y={y} fontFamily={font} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} stroke={stroke} strokeWidth={sw} paintOrder="stroke" strokeLinejoin="round" opacity={opacity} letterSpacing={ls} dominantBaseline="middle">{children}</text>
);
// text that writes itself in
export const Typed: React.FC<{ text: string; start: number; cps?: number; frame: number } & Omit<React.ComponentProps<typeof Txt>, 'children'>> = ({ text, start, cps = 28, frame, ...rest }) => {
  const n = Math.floor(clamp((frame - start) / 30 * cps, 0, text.length));
  return <Txt {...rest}>{text.slice(0, n)}</Txt>;
};

// Speech bubble with a tail; pops in at `at`.
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; text: string | string[]; at: number; frame: number; out?: number; size?: number; tail?: [number, number]; fill?: string; color?: string }> = ({ x, y, w, h, text, at, frame, out = 1e9, size = 40, tail = [-30, 60], fill = '#fff', color = INK }) => {
  const k = pop(frame, at, 10) * (1 - clamp((frame - out) / 6));
  if (k <= 0) return null;
  const lines = Array.isArray(text) ? text : [text];
  return (
    <g transform={`translate(${x},${y}) scale(${k}) rotate(${(1 - k) * -8})`}>
      <path d={`M${tail[0] - 18},${h / 2 - 4} L${tail[0] + tail[0] * 0.6},${h / 2 + tail[1]} L${tail[0] + 22},${h / 2 - 4} Z`} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={fill} stroke={INK} strokeWidth={6} />
      <path d={`M${tail[0] - 14},${h / 2 - 3} L${tail[0] + 18},${h / 2 - 3}`} stroke={fill} strokeWidth={8} />
      {lines.map((l, i) => <Txt key={i} x={0} y={(i - (lines.length - 1) / 2) * size * 1.12 + 2} size={size} fill={color}>{l}</Txt>)}
    </g>
  );
};

// Pop wrapper: scales children from a point with overshoot
export const Pop: React.FC<{ at: number; frame: number; x: number; y: number; d?: number; out?: number; children: React.ReactNode; spin?: number }> = ({ at, frame, x, y, d = 12, out = 1e9, children, spin = 0 }) => {
  const k = pop(frame, at, d) * (1 - E.in(clamp((frame - out) / 7)));
  if (k <= 0.001) return null;
  return <g transform={`translate(${x},${y}) scale(${k}) rotate(${(1 - k) * spin}) translate(${-x},${-y})`}>{children}</g>;
};

// A room: wall, floor, baseboard, soft light. The cheapest way to get depth: wall and floor are separate tones.
export const Room: React.FC<{ wall?: string; floor?: string; floorY?: number; w?: number; x0?: number }> = ({ wall = C.wall, floor = C.slate, floorY = 800, w = 2600, x0 = -340 }) => (
  <g>
    <rect x={x0} y={-300} width={w} height={floorY + 300} fill={wall} />
    <rect x={x0} y={floorY} width={w} height={700} fill={floor} />
    <rect x={x0} y={floorY - 26} width={w} height={26} fill={shade(wall, -0.25)} />
    <path d={`M${x0},${floorY} L${x0 + w},${floorY}`} stroke={INK} strokeWidth={6} />
  </g>
);

// Scene transition wipe: an ink panel that sweeps across (use at the end of a scene; `at` = start frame)
export const Wipe: React.FC<{ at: number; frame: number; d?: number; color?: string; dir?: 1 | -1 }> = ({ at, frame, d = 9, color = INK, dir = 1 }) => {
  const t = clamp((frame - at) / d);
  if (t <= 0) return null;
  const xx = dir > 0 ? lerp(-W * 1.3, 0, E.inOut(t)) : lerp(W * 1.3, 0, E.inOut(t));
  return <path d={`M${xx - 200},-10 L${xx + W + 400},-10 L${xx + W + 200},${H + 10} L${xx - 400},${H + 10} Z`} fill={color} />;
};
export const WipeIn: React.FC<{ frame: number; d?: number; color?: string; dir?: 1 | -1 }> = ({ frame, d = 9, color = INK, dir = 1 }) => {
  const t = clamp(frame / d);
  if (t >= 1) return null;
  const xx = dir > 0 ? lerp(0, W * 1.4, E.inOut(t)) : lerp(0, -W * 1.4, E.inOut(t));
  return <path d={`M${xx - 400},-10 L${xx + W + 200},-10 L${xx + W + 400},${H + 10} L${xx - 200},${H + 10} Z`} fill={color} />;
};
