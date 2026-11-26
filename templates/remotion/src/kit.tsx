// The tooncast kit, part 2: timing helpers, text that always fits, money, machines, sets and props.
// Everything is drawn in code as SVG on a 1920x1080 stage, so it stays sharp at 4K.
import React from 'react';
import { C, E, INK, P, clamp, kf, lerp, noise, pop, ramp, rnd, shade } from './toon/core';
import { CAST, Figure, Look } from './toon/Figure';
import { BRUSH, HAND, MONO, SANS, Plane, Room, Spot, Txt, Cone } from './toon/stage';
import { Calendar, Desk, Lamp, LaptopBack, Mug, NightWindow, Shelf } from './toon/props';
import TL from './timeline.json';
export { cue, useShot, ps, pe, END } from './toon/time';
export type { Shot } from './toon/time';
import { ps, pe, END } from './toon/time';
const o = { stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
export const OUT = o;

// ---------- text that always fits ----------
export const tw = (text: string, size: number, font: string = SANS) => {
  if (font === MONO) return text.length * size * 0.61;
  let w = 0;
  for (const ch of text) w += /[A-Z]/.test(ch) ? 0.71 : /[a-z]/.test(ch) ? 0.56 : /[0-9$]/.test(ch) ? 0.62 : ch === ' ' ? 0.28 : /[MW%]/.test(ch) ? 0.9 : 0.34;
  return w * size * (font === HAND || font === BRUSH ? 0.72 : 1);
};
export const Fit: React.FC<{ x: number; y: number; w: number; size: number; children: string; font?: string; weight?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; ls?: number; stroke?: string; sw?: number; rot?: number; opacity?: number }> = ({ x, y, w, size, children, font = SANS, weight = 900, ...rest }) => {
  const est = tw(children, size, font) + (rest.ls || 0) * children.length;
  return <Txt x={x} y={y} size={est > w ? (size * w) / est : size} font={font} weight={weight} {...rest}>{children}</Txt>;
};
// label in a dark pill that pops in (and out)
export const Chip: React.FC<{ x: number; y: number; text: string; f: number; at?: number; out?: number; size?: number; fill?: string; color?: string; font?: string; weight?: number; rot?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, f, at = 0, out = 1e9, size = 40, fill = '#11131C', color = '#fff', font = SANS, weight = 900, rot = 0, anchor = 'middle' }) => {
  const k = pop(f, at, 10) * (1 - ramp(f, out, out + 6, E.in)); if (k <= 0.001) return null;
  const w = tw(text, size, font) + size * 1.3, x0 = anchor === 'middle' ? -w / 2 : anchor === 'start' ? 0 : -w;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot + (1 - k) * -6}) scale(${k})`}>
      <rect x={x0} y={-size * 0.86} width={w} height={size * 1.72} rx={size * 0.42} fill={fill} stroke={INK} strokeWidth={6} />
      <Txt x={x0 + w / 2} y={3} size={size} font={font} weight={weight} fill={color}>{text}</Txt>
    </g>
  );
};
// big outlined number or word
export const Big: React.FC<{ x: number; y: number; text: string; f: number; at?: number; out?: number; size?: number; color?: string; w?: number; rot?: number; font?: string; sub?: string; subSize?: number; subColor?: string }> = ({ x, y, text, f, at = 0, out = 1e9, size = 150, color = C.gold, w = 1700, rot = 0, font = SANS, sub, subSize, subColor = '#fff' }) => {
  const k = pop(f, at, 11) * (1 - ramp(f, out, out + 6, E.in)); if (k <= 0.001) return null;
  const ss = subSize || size * 0.36;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot + (1 - k) * -5}) scale(${k})`}>
      <Fit x={0} y={0} w={w} size={size} font={font} fill={color} stroke={INK} sw={size * 0.09}>{text}</Fit>
      {sub && <Fit x={0} y={size * 0.62 + ss * 0.5} w={w} size={ss} fill={subColor} stroke={INK} sw={ss * 0.22} weight={800}>{sub}</Fit>}
    </g>
  );
};
// hand-lettered note
export const Note: React.FC<{ x: number; y: number; text: string; f: number; at?: number; out?: number; size?: number; color?: string; rot?: number }> = ({ x, y, text, f, at = 0, out = 1e9, size = 64, color = '#fff', rot = 0 }) => {
  const k = pop(f, at, 10) * (1 - ramp(f, out, out + 6, E.in)); if (k <= 0.001) return null;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}><Txt x={0} y={0} size={size} font={BRUSH} fill={color} stroke={INK} sw={size * 0.12}>{text}</Txt></g>;
};
// chapter tag, top left, at the start of an act
export const Chapter: React.FC<{ n: number; title: string; f: number; at?: number; hold?: number }> = ({ n, title, f, at = 4, hold = 78 }) => {
  const k = ramp(f, at, at + 10, E.out) * (1 - ramp(f, at + hold, at + hold + 10, E.in)); if (k <= 0) return null;
  const w = tw(title, 40) + 150;
  return (
    <g transform={`translate(${70 - (1 - k) * 700},70)`}>
      <rect x={0} y={0} width={w} height={84} rx={18} fill={C.gold} stroke={INK} strokeWidth={7} />
      <circle cx={46} cy={42} r={27} fill={INK} /><Txt x={46} y={44} size={36} font={SANS} weight={900} fill={C.gold}>{String(n)}</Txt>
      <Txt x={92} y={45} size={40} anchor="start" font={SANS} weight={900} fill={INK} ls={1}>{title}</Txt>
    </g>
  );
};
// a digital clock for the night it happens (HUD): time, a small date line, AM or PM
export const Clock: React.FC<{ time: string; f: number; at?: number; x?: number; y?: number; s?: number; date?: string; ampm?: string }> = ({ time, f, at = 0, x = 70, y = 60, s = 1, date = 'TONIGHT', ampm = 'PM' }) => {
  const k = lerp(0.72, 1, E.back(clamp((f - at) / 8)));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={0} y={0} width={470} height={170} rx={26} fill="#0B0D15" stroke={INK} strokeWidth={8} />
      <Txt x={30} y={36} size={26} anchor="start" font={SANS} weight={800} fill={C.fog} ls={2}>{date}</Txt>
      <g transform={`translate(30,108) scale(1,${f < at ? 1 : k})`}><Txt x={0} y={0} size={96} anchor="start" font={MONO} weight={700} fill={f >= at && f < at + 10 ? '#fff' : C.amber}>{time}</Txt></g>
      <Txt x={440} y={124} size={40} anchor="end" font={MONO} weight={700} fill={C.amber}>{ampm}</Txt>
      <circle cx={430} cy={36} r={9} fill={C.red} opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.16))} />
    </g>
  );
};

// ---------- props ----------
const CHAIN: Record<string, [string, string]> = { XRP: ['#9AA6C4', 'XRP'], SOL: ['#9B6CF0', 'SOL'], OP: ['#FF6B6B', 'OP'], BTC: ['#F2A531', 'BTC'], TRX: ['#D6455A', 'TRX'], ETH: ['#8496F5', 'ETH'], USDT: ['#2DB58A', '$'], USDC: ['#3C8CE8', '$'], USD: ['#3DBE6C', '$'], GOLD: [C.gold, '$'] };
export const ChainCoin: React.FC<{ x: number; y: number; r?: number; t?: string; spin?: number; rot?: number; opacity?: number; ice?: number }> = ({ x, y, r = 30, t = 'GOLD', spin = 0, rot = 0, opacity = 1, ice = 0 }) => {
  const [col0, g] = CHAIN[t] || CHAIN.GOLD, col = ice > 0 ? shade('#9FD8F5', -0.1 * (1 - ice)) : col0, k = Math.abs(Math.cos(spin * Math.PI * 2));
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${Math.max(0.14, k)},1)`} opacity={opacity}>
      <circle r={r} cx={r * 0.12} fill={shade(col, -0.3)} stroke={INK} strokeWidth={5} /><circle r={r} fill={col} stroke={INK} strokeWidth={5} />
      <circle r={r * 0.74} fill="none" stroke={shade(col, -0.24)} strokeWidth={r * 0.09} />
      {k > 0.4 && <text x={0} y={g.length > 1 ? r * 0.2 : r * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={g.length > 2 ? r * 0.56 : g.length > 1 ? r * 0.72 : r * 1.1} fill={shade(col, -0.5)}>{g}</text>}
      <path d={`M${-r * 0.55},${-r * 0.5} Q${-r * 0.2},${-r * 0.8} ${r * 0.2},${-r * 0.74}`} stroke="#fff" strokeWidth={r * 0.11} strokeLinecap="round" fill="none" opacity={0.7} />
    </g>
  );
};
// a pile of coins: n coins stacked in a rough heap. Origin = bottom centre.
export const Pile: React.FC<{ x: number; y: number; n: number; t?: string; r?: number; w?: number; seed?: number; ice?: number }> = ({ x, y, n, t = 'GOLD', r = 24, w = 260, seed = 1, ice = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    {[...Array(Math.max(0, Math.round(n)))].map((_, i) => { const row = Math.floor(Math.sqrt(i * 0.9)), k = rnd(i * 3.3 + seed); const span = Math.max(0.15, 1 - row * 0.16); return <ChainCoin key={i} x={(k - 0.5) * w * span} y={-r * 0.7 - row * r * 0.95 - rnd(i + seed * 7) * 8} r={r} t={t} rot={(rnd(i + seed) - 0.5) * 40} ice={ice} />; })}
  </g>
);
// ice block. Origin = bottom centre. k grows it.
export const Ice: React.FC<{ x: number; y: number; w: number; h: number; k?: number; f?: number }> = ({ x, y, w, h, k = 1, f = 0 }) => k <= 0 ? null : (
  <g transform={`translate(${x},${y}) scale(${lerp(0.4, 1, E.back(clamp(k)))},${clamp(k * 1.2)})`} opacity={clamp(k * 3)}>
    <path d={`M${-w / 2},0 L${-w / 2 + 14},${-h + 20} L${-w * 0.2},${-h} L${w * 0.3},${-h + 10} L${w / 2},${-h + 34} L${w / 2 - 8},0 Z`} fill="#BFE8FF" opacity={0.72} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${w * 0.1},${-h + 6} L${w * 0.3},${-h + 10} L${w / 2},${-h + 34} L${w / 2 - 8},0 L${w * 0.24},0 Z`} fill="#8CCBF2" opacity={0.55} />
    <path d={`M${-w * 0.34},${-h * 0.8} L${-w * 0.24},${-h * 0.3} M${-w * 0.2},${-h * 0.84} L${-w * 0.14},${-h * 0.56}`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.75 + 0.2 * Math.sin(f * 0.2)} />
    {[[-0.5, -0.5], [0.5, -0.7], [0.56, -0.2], [-0.56, -0.9]].map(([a, b], i) => <path key={i} d="M0,-16 L5,-5 L16,0 L5,5 L0,16 L-5,5 L-16,0 L-5,-5 Z" transform={`translate(${a * w},${b * h}) scale(${0.6 + 0.4 * Math.sin(f * 0.25 + i * 2)})`} fill="#fff" />)}
  </g>
);
// boxy robot: "the program". Origin = ground under the wheels.
export const Robot: React.FC<{ x: number; y: number; s?: number; f?: number; eye?: string; mask?: boolean; arm?: number; broom?: boolean; flip?: boolean; label?: string; happy?: number; bob?: number }> = ({ x, y, s = 1, f = 0, eye = C.sky, mask, arm = 20, broom, flip, label, happy = 0.5, bob = 1 }) => {
  const by = Math.sin(f * 0.22) * 4 * bob;
  return (
    <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`}>
      <ellipse cx={0} cy={4} rx={96} ry={14} fill="#000" opacity={0.25} />
      <g filter={`url(#boil${Math.floor(f / 4) % 3})`}>
        <circle cx={-46} cy={-24} r={24} fill="#454D6B" {...o} /><circle cx={46} cy={-24} r={24} fill="#454D6B" {...o} /><circle cx={-46} cy={-24} r={7} fill={INK} /><circle cx={46} cy={-24} r={7} fill={INK} />
        <g transform={`translate(0,${by})`}>
          {/* back arm */}
          <path d="M-72,-150 q-34,30 -26,74" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M-72,-150 q-34,30 -26,74" fill="none" stroke="#9BA5C2" strokeWidth={17} strokeLinecap="round" />
          <rect x={-74} y={-196} width={148} height={156} rx={24} fill="#C9CFDD" {...o} /><path d="M26,-196 L50,-196 Q74,-196 74,-172 L74,-64 Q74,-40 50,-40 L40,-40 Q58,-110 26,-196 Z" fill="#AEB6C8" />
          <rect x={-74} y={-196} width={148} height={156} rx={24} fill="none" {...o} />
          <rect x={-46} y={-150} width={92} height={56} rx={10} fill="#11131C" {...o} strokeWidth={5} />
          {label ? <Fit x={0} y={-121} w={80} size={22} fill={C.amber}>{label}</Fit> : [0, 1, 2].map((i) => <circle key={i} cx={-24 + i * 24} cy={-122} r={8} fill={[C.green, C.amber, C.red][i]} opacity={Math.floor(f / 6 + i) % 3 === 0 ? 1 : 0.3} />)}
          <rect x={-13} y={-214} width={26} height={22} fill="#8C96B4" {...o} strokeWidth={5} />
          <path d="M0,-296 L0,-330" stroke={INK} strokeWidth={8} strokeLinecap="round" /><circle cx={0} cy={-336} r={11} fill={Math.floor(f / 8) % 2 ? eye : '#fff'} {...o} strokeWidth={5} />
          <rect x={-62} y={-298} width={124} height={90} rx={22} fill="#E3E8F2" {...o} />
          {mask && <rect x={-62} y={-276} width={124} height={40} fill={INK} />}
          {[-26, 26].map((ex) => <g key={ex}><circle cx={ex} cy={-256} r={15} fill={mask ? '#fff' : '#11131C'} stroke={INK} strokeWidth={4} /><circle cx={ex} cy={-256} r={8} fill={eye} /><circle cx={ex + 3} cy={-259} r={3} fill="#fff" /></g>)}
          <path d={`M-20,${-226 - happy * 2} Q0,${-226 + happy * 14} 20,${-226 - happy * 2}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          {/* front arm (rotates at the shoulder) */}
          <g transform={`translate(70,-150) rotate(${arm})`}>
            {broom && <g transform="translate(0,84) rotate(-14)"><path d="M0,-150 L0,70" stroke={INK} strokeWidth={17} strokeLinecap="round" /><path d="M0,-150 L0,70" stroke={C.woodLight} strokeWidth={8} strokeLinecap="round" /><path d="M-46,70 L46,70 L62,134 L-62,134 Z" fill="#E8B84D" {...o} />{[-36, -14, 8, 30].map((b) => <path key={b} d={`M${b},82 L${b * 1.25},128`} stroke={INK} strokeWidth={4} />)}<rect x={-50} y={58} width={100} height={20} rx={6} fill={C.red} {...o} strokeWidth={5} /></g>}
            <path d="M0,0 L0,84" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M0,0 L0,84" stroke="#C9CFDD" strokeWidth={17} strokeLinecap="round" /><circle cx={0} cy={84} r={17} fill="#8C96B4" {...o} strokeWidth={5} />
          </g>
        </g>
      </g>
    </g>
  );
};
// Cash drawer (the hot wallet). Origin = top centre of the till body. open 0..1 slides the tray out, level 0..1 fills it.
export const Till: React.FC<{ x: number; y: number; s?: number; open?: number; level?: number; label?: string; t?: string; f?: number; lamp?: string; sub?: string }> = ({ x, y, s = 1, open = 1, level = 1, label = 'CASH DRAWER', t = 'GOLD', f = 0, lamp, sub }) => {
  const n = Math.round(level * 30), ty = 150 + open * 150;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* tray */}
      <g transform={`translate(0,${ty - 150})`}>
        <path d="M-250,150 L250,150 L282,300 L-282,300 Z" fill="#232A45" {...o} />
        {[...Array(5)].map((_, c) => <path key={c} d={`M${-250 + c * 125},150 L${-282 + c * 141},300`} stroke={INK} strokeWidth={5} />)}
        {[...Array(n)].map((_, i) => { const c = i % 5, r = Math.floor(i / 5); return <ChainCoin key={i} x={-204 + c * 102 + r * 2} y={280 - r * 22} r={30} t={t} rot={(rnd(i) - 0.5) * 20} />; })}
        <path d="M-282,300 L282,300 L282,352 Q282,372 262,372 L-262,372 Q-282,372 -282,352 Z" fill="#5B6485" {...o} /><rect x={-70} y={322} width={140} height={22} rx={11} fill="#D8DDEA" {...o} strokeWidth={5} />
      </g>
      <rect x={-290} y={0} width={580} height={164} rx={22} fill="#3B4A78" {...o} /><path d="M150,0 L268,0 Q290,0 290,22 L290,142 Q290,164 268,164 L190,164 Q230,80 150,0 Z" fill="#2E3A62" /><rect x={-290} y={0} width={580} height={164} rx={22} fill="none" {...o} />
      <rect x={-250} y={30} width={380} height={100} rx={14} fill="#11131C" {...o} />
      <Fit x={-60} y={sub ? 64 : 82} w={350} size={sub ? 38 : 46} fill={C.amber} ls={2}>{label}</Fit>
      {sub && <Fit x={-60} y={106} w={350} size={26} fill="#fff" weight={800}>{sub}</Fit>}
      <circle cx={214} cy={80} r={30} fill={lamp || '#24304F'} {...o} />{lamp && <Spot x={214} y={80} rx={120} ry={120} color={lamp} o={0.4 + 0.15 * Math.sin(f * 0.5)} blend="screen" />}
    </g>
  );
};
// The signing service: box with lamps and a pen arm. Group origin at its top-left; tip = pen tip in scene coords (pass null to rest).
export const Machine: React.FC<{ x?: number; y?: number; f: number; tip?: { x: number; y: number } | null; lamp?: 'off' | 'green' | 'red' | 'blink'; label?: [string, string] }> = ({ x = 1420, y = 250, f, tip = null, lamp = 'off', label = ['SIGNING', 'SERVICE'] }) => {
  const sh = { x: x + 140, y: y + 150 }, L1 = 300, L2 = 300;
  const tp = tip || { x: x - 60, y: y + 220 + Math.sin(f * 0.2) * 6 };
  const dx = tp.x - sh.x, dy = tp.y - 60 - sh.y, dd = Math.max(40, Math.min(Math.hypot(dx, dy), L1 + L2 - 1));
  const a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), hh = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const el = { x: sh.x + (dx * a) / dd - (hh * dy) / dd, y: sh.y + (dy * a) / dd + (hh * dx) / dd };
  const green = lamp === 'green', red = lamp === 'red' || (lamp === 'blink' && Math.floor(f / 3) % 2 === 1);
  return (
    <g>
      <rect x={x} y={y} width={560} height={640} rx={30} fill="#3B4A78" stroke={INK} strokeWidth={8} /><rect x={x + 340} y={y} width={220} height={640} rx={30} fill="#2E3A62" /><rect x={x} y={y} width={560} height={640} rx={30} fill="none" stroke={INK} strokeWidth={8} />
      <rect x={x + 50} y={y + 310} width={400} height={110} rx={14} fill="#11131C" stroke={INK} strokeWidth={7} />
      <Txt x={x + 250} y={y + 350} size={36} font={SANS} weight={900} fill="#fff" ls={2}>{label[0]}</Txt><Txt x={x + 250} y={y + 390} size={36} font={SANS} weight={900} fill="#fff" ls={2}>{label[1]}</Txt>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={x + 60 + i * 96} y={y + 470} width={70} height={18} rx={8} fill={Math.floor(f / 5 + i) % 4 === 0 ? C.amber : '#24304F'} stroke={INK} strokeWidth={4} />)}
      <circle cx={x + 400} cy={y + 80} r={34} fill={green ? C.green : '#24304F'} stroke={INK} strokeWidth={7} />{green && <Spot x={x + 400} y={y + 80} rx={170} ry={170} color={C.green} o={0.55 + 0.2 * Math.sin(f * 0.6)} blend="screen" />}
      <circle cx={x + 310} cy={y + 80} r={34} fill={red ? C.red : '#24304F'} stroke={INK} strokeWidth={7} />
      <path d={`M${sh.x},${sh.y} L${el.x},${el.y} L${tp.x},${tp.y - 60}`} fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${sh.x},${sh.y} L${el.x},${el.y} L${tp.x},${tp.y - 60}`} fill="none" stroke="#C9CFDD" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={sh.x} cy={sh.y} r={34} fill="#8C96B4" stroke={INK} strokeWidth={7} /><circle cx={el.x} cy={el.y} r={22} fill="#8C96B4" stroke={INK} strokeWidth={6} />
      <g transform={`translate(${tp.x},${tp.y})`}><path d="M-13,-84 L13,-84 L13,-22 L0,0 L-13,-22 Z" fill={C.blueDark} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-6,-12 L0,0 L6,-12 Z" fill={INK} /></g>
    </g>
  );
};
// conveyor belt. d = travel in px.
export const Belt: React.FC<{ y: number; d: number; x0?: number; x1?: number }> = ({ y, d, x0 = -500, x1 = 1500 }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={80} rx={20} fill="#2A304A" stroke={INK} strokeWidth={7} />
    {[...Array(Math.ceil((x1 - x0) / 90) + 2)].map((_, i) => { const span = Math.ceil((x1 - x0) / 90 + 2) * 90, xx = (((i * 90 + d) % span) + span) % span + x0; return xx < x1 - 30 && xx > x0 + 30 ? <path key={i} d={`M${xx},${y + 8} L${xx - 22},${y + 72}`} stroke="#3A4160" strokeWidth={10} strokeLinecap="round" /> : null; })}
    {[...Array(Math.floor((x1 - x0) / 520) + 1)].map((_, i) => <circle key={i} cx={x0 + 80 + i * 520} cy={y + 40} r={30} fill="#8C96B4" stroke={INK} strokeWidth={6} />)}
  </g>
);
// server rack. Origin = bottom centre.
export const Rack: React.FC<{ x: number; y: number; s?: number; f?: number; bad?: number; seed?: number }> = ({ x, y, s = 1, f = 0, bad = 0, seed = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-110} y={-520} width={220} height={520} rx={14} fill="#2A304A" {...o} /><rect x={40} y={-520} width={70} height={520} rx={14} fill="#222840" /><rect x={-110} y={-520} width={220} height={520} rx={14} fill="none" {...o} />
    {[...Array(7)].map((_, i) => <g key={i} transform={`translate(0,${-490 + i * 68})`}><rect x={-90} y={0} width={180} height={52} rx={8} fill="#11131C" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3].map((j) => <circle key={j} cx={-66 + j * 22} cy={26} r={7} fill={bad > 0 && (i + j) % 3 === 0 ? C.red : rnd(i * 5 + j + seed) > 0.4 ? C.green : C.amber} opacity={Math.floor(f / (4 + ((i + j) % 4)) + i * j) % 3 === 0 ? 0.35 : 1} />)}<rect x={30} y={18} width={46} height={16} rx={4} fill="#2A304A" /></g>)}
  </g>
);
// day window with sky and a skyline. Origin = top-left.
export const DayWindow: React.FC<{ x: number; y: number; w?: number; h?: number; f?: number; dusk?: boolean }> = ({ x, y, w = 500, h = 400, f = 0, dusk }) => {
  const id = `dwin${Math.round(x)}${Math.round(y)}`;
  return (
    <g transform={`translate(${x},${y})`}>
      <defs><clipPath id={id}><rect x={0} y={0} width={w} height={h} rx={10} /></clipPath><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk ? '#4A3E7A' : '#7CC4F5'} /><stop offset="1" stopColor={dusk ? '#F2A06B' : '#D7EEFC'} /></linearGradient></defs>
      <rect x={0} y={0} width={w} height={h} rx={10} fill={`url(#${id}s)`} />
      <g clipPath={`url(#${id})`}>
        <circle cx={w * 0.74} cy={dusk ? h * 0.62 : 90} r={44} fill={dusk ? '#FFD36B' : '#FFF4C2'} />
        {[0, 1, 2].map((i) => { const cx = ((i * 230 + f * (0.25 + i * 0.08)) % (w + 240)) - 120; return <g key={i} opacity={0.9}><ellipse cx={cx} cy={70 + i * 46} rx={66} ry={22} fill="#fff" /><ellipse cx={cx + 36} cy={56 + i * 46} rx={40} ry={22} fill="#fff" /></g>; })}
        {[[0, 170, 90], [80, 240, 110], [180, 140, 80], [250, 270, 120], [360, 190, 100], [450, 230, 130]].map(([bx, bh, bw], i) => <rect key={i} x={bx - 20} y={h - bh} width={bw} height={bh + 10} fill={dusk ? (i % 2 ? '#3B2F5E' : '#4A3A70') : i % 2 ? '#8FA6CC' : '#A5B9DA'} />)}
      </g>
      <rect x={0} y={0} width={w} height={h} rx={10} fill="none" stroke={INK} strokeWidth={12} /><rect x={0} y={0} width={w} height={h} rx={10} fill="none" stroke="#C9B8A4" strokeWidth={6} />
      <path d={`M${w / 2},0 L${w / 2},${h} M0,${h * 0.46} L${w},${h * 0.46}`} stroke={INK} strokeWidth={10} /><path d={`M${w / 2},0 L${w / 2},${h} M0,${h * 0.46} L${w},${h * 0.46}`} stroke="#C9B8A4" strokeWidth={4} />
      <rect x={-18} y={h - 4} width={w + 36} height={22} rx={6} fill="#C9B8A4" {...o} />
    </g>
  );
};

// ---------- sets ----------
export const SIT: P = { turn: 0.62, lean: 5, eyeX: 0.6, eyeY: 0.3, smile: 0.2, lhx: 62, lhy: -186, rhx: 132, rhy: -190, headTilt: 3 };
export const typing = (p: P, f: number, k = 1): P => ({ ...p, lhy: p.lhy + Math.abs(Math.sin(f * 0.9)) * 7 * k, rhy: p.rhy + Math.abs(Math.sin(f * 0.9 + 1.6)) * 7 * k, eyeX: (p.eyeX ?? 0) + Math.sin(f * 0.11) * 0.2 });
// Office desk scene (the planes; put it inside a <Scene>). The engineer sits at x 842, laptop at x 1080 with its lid to the viewer.
export const Office: React.FC<{ f: number; camX?: number; look: Look; pose: P; night?: boolean; dusk?: boolean; month?: string; day?: string; tag?: [string, string]; wall?: string; floor?: string; glow?: number; alarm?: number; lapColor?: string; empty?: boolean; children?: React.ReactNode; back?: React.ReactNode; tagColor?: string; lapDx?: number; behind?: React.ReactNode }> = ({ f, camX = 960, look, pose, night, dusk, month = 'JUNE', day, tag = ['WORK', 'LAPTOP'], wall, floor, glow = 0.28, alarm = 0, lapColor, empty, children, back, tagColor = '#F2B631', lapDx = 0, behind }) => {
  const wl = wall || (night ? '#2C3352' : '#4C5A8C'), fl = floor || (night ? '#20263F' : '#333D66');
  return (
    <>
      <Plane depth={1.7}>
        <Room wall={wl} floor={fl} floorY={900} />
        <Spot x={1180} y={470} rx={640} ry={420} color={night ? '#7FA8FF' : '#FFF1CF'} o={night ? 0.16 : 0.2} />
        {night ? <NightWindow x={130} y={120} w={500} h={400} dx={(camX - 960) * -0.12} frame={f} /> : <DayWindow x={130} y={120} w={500} h={400} f={f} dusk={dusk} />}
        {month && <Calendar x={1210} y={150} month={month} day={day} rot={-2} />}
        <Shelf x={1390} y={day ? 520 : 420} w={400} frame={f} />
        {!night && <path d="M150,560 L640,560 L900,1200 L-100,1200 Z" fill="#fff" opacity={0.06} />}
        {night && <Spot x={420} y={720} rx={420} ry={300} color="#FFD9A0" o={0.2} />}
        {alarm > 0 && <rect x={-400} y={-400} width={2800} height={1900} fill={C.red} opacity={0.2 * alarm * (0.5 + 0.5 * Math.sin(f * 0.7))} />}
        {back}
      </Plane>
      <Plane depth={1}>
        <rect x={720} y={590} width={250} height={330} rx={50} fill={night ? '#3A4160' : '#515C8A'} stroke={INK} strokeWidth={6} />
        {!empty && <Figure look={look} pose={pose} x={842} y={985} s={1.14} frame={f} hideLegs shadow={false} light={1} />}
        {!empty && <Spot x={930} y={590} rx={210} ry={190} color="#9CC8FF" o={glow} blend="screen" />}
        {behind}
        <Desk x={330} y={770} w={1300} h={420} color={night ? '#7A5440' : '#946A50'} />
        <Lamp x={470} y={772} s={0.95} />
        {night && <Cone x={392} y={574} w0={110} w1={520} h={210} color="#FFE2A8" o={0.22} rot={-8} />}
        <g transform={`translate(${lapDx},0)`}><LaptopBack x={1080} y={770} s={0.82} color={lapColor}>
          <g transform="translate(0,-128)"><rect x={-48} y={-30} width={96} height={60} rx={10} fill={tagColor} stroke={INK} strokeWidth={5} /><Fit x={0} y={-8} w={84} size={17} fill={INK}>{tag[0]}</Fit><Fit x={0} y={12} w={84} size={17} fill={INK}>{tag[1]}</Fit></g>
        </LaptopBack></g>
        <Mug x={1330} y={772} frame={f} color="#E9EDF5" />
        {children}
      </Plane>
    </>
  );
};
// a screen that fills the frame (browser or app window). Children draw inside x 80..1840, y 170..1000.
export const Screen: React.FC<{ title?: string; f: number; children: React.ReactNode; url?: string; dark?: boolean }> = ({ title = '', f, children, url, dark }) => (
  <g>
    <rect x={-300} y={-300} width={2600} height={1700} fill="#12162A" />
    <rect x={60} y={50} width={1800} height={980} rx={30} fill={dark ? '#1F2438' : '#EEF1F8'} stroke={INK} strokeWidth={8} />
    <path d="M60,150 L1860,150" stroke={INK} strokeWidth={6} /><path d="M90,50 L1830,50 Q1860,50 1860,80 L1860,150 L60,150 L60,80 Q60,50 90,50 Z" fill={dark ? '#2A304A' : '#D5DBEA'} stroke={INK} strokeWidth={8} />
    {[0, 1, 2].map((i) => <circle key={i} cx={112 + i * 40} cy={100} r={13} fill={[C.red, C.gold, C.green][i]} stroke={INK} strokeWidth={4} />)}
    {url ? <><rect x={260} y={74} width={1100} height={52} rx={26} fill={dark ? '#161A2B' : '#fff'} stroke={INK} strokeWidth={5} /><Txt x={292} y={102} size={28} anchor="start" font={MONO} fill={dark ? C.mist : '#4A5270'}>{url}</Txt></> : <Txt x={260} y={102} size={34} anchor="start" font={SANS} weight={800} fill={dark ? '#fff' : INK}>{title}</Txt>}
    <defs><clipPath id="scr"><rect x={64} y={153} width={1792} height={873} rx={4} /></clipPath></defs>
    <g clipPath="url(#scr)">{children}</g>
  </g>
);
// thieves' hideout backdrop (far plane content)
export const LairBack: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-500} y={-400} width={3000} height={1900} fill="#171425" />
    {[...Array(10)].map((_, i) => <rect key={i} x={-400 + i * 300} y={-400} width={14} height={1900} fill="#130F1F" />)}
    <rect x={-500} y={820} width={3000} height={700} fill="#110E1B" /><path d="M-500,820 L2500,820" stroke={INK} strokeWidth={6} />
    <Spot x={960} y={380} rx={760} ry={480} color="#6C4FD8" o={0.2} />
    {[[300, 250], [1500, 210]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-150} y={-100} width={300} height={200} rx={12} fill="#0B0D15" stroke={INK} strokeWidth={7} />{[...Array(5)].map((__, r) => <rect key={r} x={-126} y={-76 + r * 34} width={60 + rnd(r + i * 9 + Math.floor(f / 14)) * 180} height={14} rx={4} fill={C.green} opacity={0.75} />)}</g>)}
  </g>
);
// phone-sized social post (for a real quoted post). Origin = centre.
export const Post: React.FC<{ x: number; y: number; s?: number; name: string; handle: string; lines: string[]; f: number; at?: number; initials?: string; color?: string; time?: string }> = ({ x, y, s = 1, name, handle, lines, f, at = 0, initials = 'B', color = C.gold, time = '' }) => {
  const k = pop(f, at, 12); if (k <= 0) return null;
  const h = 250 + lines.length * 74;
  return (
    <g transform={`translate(${x},${y}) scale(${s * k}) rotate(${(1 - k) * 6})`}>
      <rect x={-470} y={-h / 2} width={940} height={h} rx={36} fill="#fff" stroke={INK} strokeWidth={8} />
      <circle cx={-380} cy={-h / 2 + 96} r={52} fill={color} stroke={INK} strokeWidth={6} /><Txt x={-380} y={-h / 2 + 99} size={50} font={SANS} weight={900} fill={INK}>{initials}</Txt>
      <Txt x={-304} y={-h / 2 + 78} size={44} anchor="start" font={SANS} weight={900} fill={INK}>{name}</Txt>
      <g transform={`translate(${-304 + tw(name, 44) + 34},${-h / 2 + 76})`}><circle r={19} fill={C.blue} /><path d="M-9,0 l6,7 l12,-14" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></g>
      <Txt x={-304} y={-h / 2 + 124} size={30} anchor="start" font={SANS} weight={600} fill="#6B7390">{handle}</Txt>
      {lines.map((l, i) => { const n = Math.floor(clamp((f - at - 10 - i * 14) / 16) * l.length); return <Txt key={i} x={-420} y={-h / 2 + 222 + i * 74} size={54} anchor="start" font={SANS} weight={800} fill={INK}>{l.slice(0, n)}</Txt>; })}
      <Txt x={-420} y={h / 2 - 44} size={28} anchor="start" font={SANS} weight={600} fill="#8E97B0">{time}</Txt>
    </g>
  );
};
// flying coins from A to B on arcs: n coins, staggered from frame `at`, each takes `d` frames.
export const Fly: React.FC<{ f: number; at: number; n: number; from: [number, number]; to: [number, number]; d?: number; gap?: number; t?: string; r?: number; arc?: number; spread?: number; seed?: number }> = ({ f, at, n, from, to, d = 18, gap = 2, t = 'GOLD', r = 22, arc = 220, spread = 60, seed = 1 }) => (
  <g>
    {[...Array(n)].map((_, i) => {
      const tt = (f - at - i * gap) / d; if (tt <= 0 || tt >= 1) return null;
      const sx = from[0] + (rnd(i + seed) - 0.5) * spread, sy = from[1] + (rnd(i + seed * 3) - 0.5) * spread * 0.6, e = E.inOut(tt);
      return <ChainCoin key={i} x={lerp(sx, to[0], e)} y={lerp(sy, to[1], e) - Math.sin(tt * Math.PI) * arc * (0.6 + rnd(i * 2 + seed) * 0.6)} r={r} t={t} spin={tt * 2 + rnd(i)} />;
    })}
  </g>
);
// Laptop seen from the front. Origin = centre of the hinge. Children draw on the screen (-190..190, -250..-14).
export const LaptopFront: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; color?: string; screen?: string }> = ({ x, y, s = 1, children, color = '#AEB6C8', screen = '#0F1322' }) => {
  const id = `lf${Math.round(x)}${Math.round(y)}`;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-206} y={-266} width={412} height={270} rx={18} fill={color} {...o} />
      <defs><clipPath id={id}><rect x={-190} y={-250} width={380} height={236} rx={8} /></clipPath></defs>
      <rect x={-190} y={-250} width={380} height={236} rx={8} fill={screen} stroke={INK} strokeWidth={5} />
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d="M-240,4 L240,4 L262,40 Q264,52 250,52 L-250,52 Q-264,52 -262,40 Z" fill={shade(color, -0.2)} {...o} /><rect x={-50} y={12} width={100} height={12} rx={6} fill={shade(color, -0.4)} />
    </g>
  );
};
// masked eyes (the thief is "inside"). Origin = centre.
export const Eyes: React.FC<{ x: number; y: number; s?: number; f: number; band?: boolean }> = ({ x, y, s = 1, f, band = true }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {band && <rect x={-70} y={-26} width={140} height={52} rx={22} fill={INK} />}
    {[-1, 1].map((sd) => <g key={sd}><ellipse cx={sd * 28} cy={0} rx={15} ry={Math.max(1.5, 12 * (Math.floor(f / 3) % 17 === 0 ? 0.1 : 1))} fill="#fff" /><circle cx={sd * 28 + Math.sin(f * 0.13) * 6} cy={0} r={6} fill={INK} /></g>)}
  </g>
);
// gold key card: the deployment token. Origin = centre.
export const KeyCard: React.FC<{ x: number; y: number; s?: number; rot?: number; f?: number; label?: [string, string] }> = ({ x, y, s = 1, rot = 0, f = 0, label = ['ACCESS', 'KEY'] }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-150} y={-95} width={300} height={190} rx={20} fill={C.gold} {...o} strokeWidth={7} /><path d="M40,-95 L130,-95 Q150,-95 150,-75 L150,75 Q150,95 130,95 L90,95 Q120,0 40,-95 Z" fill={C.goldDark} opacity={0.6} />
    <rect x={-150} y={-95} width={300} height={190} rx={20} fill="none" {...o} strokeWidth={7} />
    <rect x={-120} y={-64} width={62} height={48} rx={8} fill="#F6E7B0" {...o} strokeWidth={5} /><path d="M-120,-40 L-58,-40 M-90,-64 L-90,-16" stroke={INK} strokeWidth={4} />
    <Fit x={0} y={26} w={260} size={34} fill={INK} ls={2}>{label[0]}</Fit><Fit x={0} y={62} w={260} size={34} fill={INK} ls={2}>{label[1]}</Fit>
    <path d={`M${-140 + ((f * 9) % 360)},-95 l40,0 l-60,190 l-40,0 Z`} fill="#fff" opacity={0.25} />
  </g>
);
// portrait card: a head and shoulders in a frame. Origin = centre. sil = dark silhouette.
export const Portrait: React.FC<{ x: number; y: number; w?: number; h?: number; look: Look; f: number; sil?: boolean; label?: string; bg?: string; pose?: P }> = ({ x, y, w = 200, h = 230, look, f, sil, label, bg = '#C9D6F2', pose = {} }) => {
  const id = `pt${Math.round(x)}${Math.round(y)}`;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2 - 12} y={-h / 2 - 12} width={w + 24} height={h + 24 + (label ? 54 : 0)} rx={10} fill="#FBF7EE" {...o} />
      <defs><clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath></defs>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={sil ? '#8E97B0' : bg} />
      <g clipPath={`url(#${id})`} style={sil ? { filter: 'brightness(0.12)' } : undefined}><Figure look={look} pose={pose} x={0} y={h / 2 + w * 0.88} s={w / 230} frame={f} hideLegs shadow={false} boil={false} /></g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={INK} strokeWidth={5} />
      {sil && <Txt x={0} y={-10} size={w * 0.5} font={SANS} weight={900} fill="#fff">?</Txt>}
      {label && <Fit x={0} y={h / 2 + 30} w={w + 8} size={28} fill={INK}>{label}</Fit>}
    </g>
  );
};
export const fmt = (v: number) => '$' + Math.round(v).toLocaleString('en-US');
export { C, E, INK, clamp, kf, lerp, noise, pop, ramp, rnd, shade, CAST, Figure };

// ---------- outdoor night and the end screen ----------
import TH from './theme.json';
/** night sky: a vertical gradient, stars and a moon (far plane content) */
export const NightSky: React.FC<{ id?: string; top?: string; bottom?: string; moon?: [number, number] | null; stars?: number }> = ({ id = 'nsky', top = '#0E1126', bottom = '#2A3368', moon = [1500, 190], stars = 46 }) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient></defs>
    <rect x={-800} y={-600} width={3600} height={2400} fill={`url(#${id})`} />
    {[...Array(stars)].map((_, i) => <circle key={i} cx={-300 + rnd(i + 3) * 2500} cy={-200 + rnd(i * 5 + 1) * 800} r={1.5 + rnd(i * 9) * 2.4} fill="#fff" opacity={0.25 + rnd(i * 2) * 0.5} />)}
    {moon && <><Spot x={moon[0]} y={moon[1]} rx={330} color="#FFF2C4" o={0.22} /><circle cx={moon[0]} cy={moon[1]} r={86} fill="#FFF2C4" /></>}
  </g>
);
/** a row of city buildings whose roofs sit around y; lit = some windows glow */
export const Skyline: React.FC<{ y: number; col: string; seed?: number; lit?: boolean }> = ({ y, col, seed = 1, lit }) => (
  <g>{[...Array(18)].map((_, i) => { const w = 110 + rnd(i + seed) * 120, h = 140 + rnd(i * 3 + seed) * 320, x = -700 + i * 190; return <g key={i}><rect x={x} y={y - h} width={w} height={h + 600} fill={col} />{lit && [...Array(Math.floor(h / 60))].map((__, r) => rnd(i * 7 + r + seed) > 0.5 ? <rect key={r} x={x + 20 + (r % 3) * 26} y={y - h + 20 + r * 56} width={14} height={20} fill={C.amber} opacity={0.7} /> : null)}</g>; })}</g>
);
/** End screen: two 16:9 slots for YouTube's video elements, a subscribe spot, the channel name and the disclaimer
 *  from theme.json. Place YouTube's end screen elements over the dashed boxes. f = frame since the shot started. */
export const EndScreen: React.FC<{ f: number; left?: string; right?: string; a?: Look; b?: Look }> = ({ f, left = 'WATCH NEXT', right = 'YOU MAY ALSO LIKE', a = CAST.thief, b = CAST.engA }) => {
  const slot = (x: number, label: string, at: number) => { const k = pop(f, at, 12); return k <= 0 ? null : (
    <g transform={`translate(${x},470) scale(${k})`}>
      <Fit x={0} y={-242} w={560} size={38} fill={C.gold} ls={3}>{label}</Fit>
      <rect x={-300} y={-200} width={600} height={338} rx={18} fill="#0B0D15" stroke={C.gold} strokeWidth={6} strokeDasharray="22 14" />
    </g>); };
  return (
    <>
      <Plane depth={1.6}><rect x={-600} y={-500} width={3300} height={2200} fill="#141830" />{[...Array(9)].map((_, i) => <rect key={i} x={-300 + i * 300} y={-500} width={60} height={2200} fill="#19204A" />)}<Spot x={960} y={480} rx={1000} ry={640} color="#5368B8" o={0.35} /></Plane>
      <Plane>
        {slot(560, left, 6)}{slot(1360, right, 12)}
        <Fit x={960} y={110} w={1500} size={64} fill="#fff" stroke={INK} sw={12}>{(TH as any).channel.toUpperCase()}</Fit>
        <Fit x={960} y={172} w={1300} size={32} fill={C.mist} weight={800}>{(TH as any).tagline}</Fit>
        <g transform={`translate(960,900) scale(${pop(f, 18, 12)})`}><circle r={78} fill="#0B0D15" stroke={C.red} strokeWidth={6} strokeDasharray="18 12" /><Fit x={0} y={112} w={320} size={30} fill="#fff" ls={3}>SUBSCRIBE</Fit></g>
        <Figure look={a} pose={{ turn: 0.5, smile: 1, eyeX: 0.8, rhx: 110, rhy: -250 + Math.sin(f * 0.25) * 16, lhx: -70, lhy: -140 }} x={170} y={1100} s={1.05} frame={f} hideLegs shadow={false} />
        <Figure look={b} pose={{ turn: -0.5, smile: 1, eyeX: -0.8, lhx: -110, lhy: -250 + Math.sin(f * 0.25 + 1.4) * 16, rhx: 70, rhy: -140 }} x={1750} y={1100} s={1.05} frame={f} hideLegs shadow={false} />
        <Fit x={960} y={1050} w={1500} size={24} fill={C.fog} weight={600}>{(TH as any).disclaimer}</Fit>
      </Plane>
    </>
  );
};
