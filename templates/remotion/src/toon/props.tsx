// Toon kit props: every object is vector, outlined in ink, flat fill plus one shade. Origins are noted per prop.
import React from 'react';
import { C, E, INK, clamp, lerp, noise, rnd, shade } from './core';
import { BRUSH, HAND, MONO, SANS, Txt } from './stage';

const SW = 6;
const o = { stroke: INK, strokeWidth: SW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

// Desk: origin = top-left of the desk top. A plank with a front panel.
export const Desk: React.FC<{ x: number; y: number; w: number; h?: number; color?: string }> = ({ x, y, w, h = 300, color = C.wood }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={20} y={30} width={w - 40} height={h} fill={shade(color, -0.3)} {...o} />
    <rect x={20} y={30} width={w - 40} height={36} fill={shade(color, -0.45)} />
    <rect x={0} y={0} width={w} height={36} rx={8} fill={color} {...o} />
    <path d={`M30,12 L${w * 0.3},12 M${w * 0.42},22 L${w * 0.7},22`} stroke={shade(color, 0.18)} strokeWidth={4} strokeLinecap="round" />
  </g>
);

// Laptop seen from behind (lid toward the viewer). Origin = centre of the hinge on the desk.
export const LaptopBack: React.FC<{ x: number; y: number; s?: number; color?: string; glow?: number; children?: React.ReactNode }> = ({ x, y, s = 1, color = '#AEB6C8', glow = 0, children }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-190,0 L190,0 L176,-232 Q174,-248 158,-248 L-158,-248 Q-174,-248 -176,-232 Z" fill={color} {...o} />
    <path d="M-190,0 L190,0 L176,-232 Q174,-248 158,-248 L60,-248 L110,0 Z" fill={shade(color, -0.14)} />
    <path d="M-190,0 L190,0 L176,-232 Q174,-248 158,-248 L-158,-248 Q-174,-248 -176,-232 Z" fill="none" {...o} />
    <rect x={-214} y={-4} width={428} height={20} rx={8} fill={shade(color, -0.3)} {...o} />
    {children}
  </g>
);

// Night window with a skyline. Origin = top-left. The skyline is its own group so it can parallax (dx).
export const NightWindow: React.FC<{ x: number; y: number; w?: number; h?: number; dx?: number; frame?: number }> = ({ x, y, w = 520, h = 420, dx = 0, frame = 0 }) => {
  const id = `win${Math.round(x)}${Math.round(y)}`;
  const b = [[0, 190, 90], [80, 260, 110], [180, 150, 80], [250, 300, 120], [360, 210, 100], [450, 250, 130], [570, 170, 90]];
  return (
    <g transform={`translate(${x},${y})`}>
      <defs><clipPath id={id}><rect x={0} y={0} width={w} height={h} rx={10} /></clipPath><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1430" /><stop offset="1" stopColor="#2A3A78" /></linearGradient></defs>
      <rect x={0} y={0} width={w} height={h} rx={10} fill={`url(#${id}s)`} />
      <g clipPath={`url(#${id})`}>
        <circle cx={w * 0.78} cy={86} r={40} fill="#F6F0D2" />
        <circle cx={w * 0.78 - 14} cy={78} r={36} fill="#16204A" opacity={0.35} />
        {[...Array(18)].map((_, i) => <circle key={i} cx={rnd(i + 1) * w} cy={rnd(i + 40) * h * 0.5} r={1.6 + rnd(i + 9) * 1.6} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(frame * 0.05 + i))} />)}
        <g transform={`translate(${dx - 40},0)`}>
          {b.map(([bx, bh, bw], i) => (
            <g key={i}>
              <rect x={bx} y={h - bh} width={bw} height={bh + 10} fill={i % 2 ? '#101633' : '#18214A'} />
              {[...Array(Math.floor(bh / 34))].map((_, r) => [...Array(Math.floor(bw / 30))].map((__, c) => {
                const on = rnd(i * 31 + r * 7 + c * 3) > 0.55; const tw = on && rnd(i + r + c) > 0.86 ? (Math.floor(frame / 25 + i + r) % 5 === 0 ? 0.2 : 1) : 1;
                return on ? <rect key={`${r}-${c}`} x={bx + 10 + c * 30} y={h - bh + 14 + r * 34} width={14} height={18} fill={C.amber} opacity={0.85 * tw} /> : null;
              }))}
            </g>
          ))}
        </g>
      </g>
      <rect x={0} y={0} width={w} height={h} rx={10} fill="none" stroke={INK} strokeWidth={SW + 6} />
      <rect x={0} y={0} width={w} height={h} rx={10} fill="none" stroke="#6B5A6A" strokeWidth={SW} />
      <path d={`M${w / 2},0 L${w / 2},${h} M0,${h * 0.46} L${w},${h * 0.46}`} stroke={INK} strokeWidth={SW + 4} />
      <path d={`M${w / 2},0 L${w / 2},${h} M0,${h * 0.46} L${w},${h * 0.46}`} stroke="#6B5A6A" strokeWidth={SW - 2} />
      <rect x={-18} y={h - 4} width={w + 36} height={22} rx={6} fill="#6B5A6A" {...o} />
    </g>
  );
};

// Tear-off wall calendar. Origin = top centre.
export const Calendar: React.FC<{ x: number; y: number; month: string; day?: string; s?: number; rot?: number }> = ({ x, y, month, day, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-92} y={0} width={184} height={day ? 196 : 150} rx={8} fill="#FBF7EE" {...o} />
    <rect x={-92} y={0} width={184} height={50} rx={8} fill={C.red} {...o} />
    <Txt x={0} y={27} size={30} font={SANS} weight={800} ls={2}>{month}</Txt>
    {day ? <Txt x={0} y={126} size={96} font={SANS} weight={900} fill={INK}>{day}</Txt> : [...Array(3)].map((_, r) => [...Array(6)].map((__, c) => <rect key={`${r}${c}`} x={-74 + c * 26} y={66 + r * 26} width={16} height={16} rx={3} fill={r === 1 && c === 3 ? C.red : '#D9D2C2'} />))}
    <circle cx={-50} cy={0} r={8} fill="#7b8194" {...o} strokeWidth={4} /><circle cx={50} cy={0} r={8} fill="#7b8194" {...o} strokeWidth={4} />
  </g>
);

// Shelf with books and a plant. Origin = left end of the board.
export const Shelf: React.FC<{ x: number; y: number; w?: number; frame?: number }> = ({ x, y, w = 420, frame = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    {[[20, 96, 30, C.teal, -4], [56, 120, 34, C.red, 0], [94, 104, 28, C.gold, 0], [126, 130, 36, C.violet, 3], [170, 90, 30, C.sky, 12]].map(([bx, bh, bw, col, r], i) => (
      <g key={i} transform={`rotate(${r} ${bx as number} 0)`}><rect x={bx as number} y={-(bh as number)} width={bw as number} height={bh as number} rx={4} fill={col as string} {...o} /><rect x={(bx as number) + 6} y={-(bh as number) + 16} width={(bw as number) - 12} height={8} fill="#fff" opacity={0.5} /></g>
    ))}
    <g transform={`translate(${w - 90},0)`}>
      {[-34, -12, 10, 30].map((a, i) => <path key={i} d="M0,-40 Q-14,-90 0,-136 Q14,-90 0,-40 Z" transform={`rotate(${a + Math.sin(frame * 0.04 + i) * 2} 0 -40)`} fill={i % 2 ? '#3E9B6A' : '#2F7F58'} {...o} strokeWidth={5} />)}
      <path d="M-34,-48 L34,-48 L26,0 L-26,0 Z" fill="#D9825B" {...o} />
    </g>
    <rect x={0} y={0} width={w} height={20} rx={6} fill={C.woodLight} {...o} />
  </g>
);

// Mug with steam. Origin = bottom centre.
export const Mug: React.FC<{ x: number; y: number; frame: number; color?: string }> = ({ x, y, frame, color = '#F4EFE6' }) => (
  <g transform={`translate(${x},${y})`}>
    {[0, 1].map((i) => { const t = ((frame + i * 23) % 46) / 46; return <path key={i} d={`M${-10 + i * 20},${-70 - t * 50} q10,-12 0,-24 q-10,-12 0,-24`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.35 * Math.sin(t * Math.PI)} />; })}
    <path d="M30,-50 q30,0 30,22 q0,22 -30,20" fill="none" stroke={INK} strokeWidth={SW + 8} /><path d="M30,-50 q30,0 30,22 q0,22 -30,20" fill="none" stroke={color} strokeWidth={8} />
    <path d="M-34,-66 L34,-66 L28,0 L-28,0 Z" fill={color} {...o} /><path d="M10,-66 L34,-66 L28,0 L16,0 Z" fill={shade(color, -0.14)} />
    <path d="M-34,-66 L34,-66 L28,0 L-28,0 Z" fill="none" {...o} />
  </g>
);

// Phone lying or held. Origin = centre. children render on the screen (clip 0..w,0..h moved to centre).
export const Phone: React.FC<{ x: number; y: number; s?: number; rot?: number; on?: number; children?: React.ReactNode; w?: number; h?: number }> = ({ x, y, s = 1, rot = 0, on = 1, children, w = 150, h = 290 }) => {
  const id = `ph${Math.round(x)}${Math.round(y)}`;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} rx={26} fill="#22242F" {...o} />
      <defs><clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} /></clipPath></defs>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={on > 0.5 ? '#F3F5FA' : '#0E1018'} />
      <g clipPath={`url(#${id})`} opacity={on}>{children}</g>
      <rect x={-22} y={-h / 2 + 6} width={44} height={10} rx={5} fill="#22242F" />
    </g>
  );
};

// Coin. Origin = centre. spin 0..1 squeezes it like a turning coin.
export const Coin: React.FC<{ x: number; y: number; r?: number; glyph?: string; spin?: number; rot?: number; color?: string; opacity?: number }> = ({ x, y, r = 30, glyph = '$', spin = 0, rot = 0, color = C.gold, opacity = 1 }) => {
  const k = Math.abs(Math.cos(spin * Math.PI * 2));
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${Math.max(0.12, k)},1)`} opacity={opacity}>
      <circle r={r} fill={shade(color, -0.25)} stroke={INK} strokeWidth={SW - 1} cx={r * 0.12} />
      <circle r={r} fill={color} stroke={INK} strokeWidth={SW - 1} />
      <circle r={r * 0.72} fill="none" stroke={shade(color, -0.25)} strokeWidth={r * 0.1} />
      {k > 0.35 && <text x={0} y={r * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={r * 1.1} fill={shade(color, -0.42)}>{glyph}</text>}
      <path d={`M${-r * 0.55},${-r * 0.5} Q${-r * 0.2},${-r * 0.8} ${r * 0.2},${-r * 0.74}`} stroke="#fff" strokeWidth={r * 0.12} strokeLinecap="round" fill="none" opacity={0.7} />
    </g>
  );
};

// Loot bag. Origin = bottom centre.
export const Bag: React.FC<{ x: number; y: number; s?: number; label?: string; color?: string; squash?: number }> = ({ x, y, s = 1, label = '$', color = '#C9A36B', squash = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s * (2 - squash)},${s * squash})`}>
    <path d="M-34,-196 Q-70,-240 -20,-236 Q0,-262 20,-236 Q70,-240 34,-196 Z" fill={shade(color, -0.1)} {...o} />
    <path d="M-40,-190 Q-150,-110 -128,-30 Q-116,0 -60,0 L60,0 Q116,0 128,-30 Q150,-110 40,-190 Z" fill={color} {...o} />
    <path d="M40,-190 Q150,-110 128,-30 Q116,0 60,0 L30,0 Q90,-60 20,-190 Z" fill={shade(color, -0.16)} />
    <path d="M-40,-190 Q-150,-110 -128,-30 Q-116,0 -60,0 L60,0 Q116,0 128,-30 Q150,-110 40,-190 Z" fill="none" {...o} />
    <rect x={-46} y={-204} width={92} height={22} rx={10} fill={C.woodDark} {...o} />
    <text x={0} y={-58} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={label.length > 2 ? 62 : 110} fill={shade(color, -0.45)}>{label}</text>
  </g>
);

// Exchange headquarters. Origin = bottom centre.
export const Tower: React.FC<{ x: number; y: number; s?: number; sign?: string; lit?: number; frame?: number; logo?: boolean; body?: string }> = ({ x, y, s = 1, sign = 'BANK', lit = 1, frame = 0, logo = false, body = '#3B4A78' }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-230,0 L-190,-620 L190,-620 L230,0 Z" fill={body} {...o} />
    <path d="M60,-620 L190,-620 L230,0 L110,0 Z" fill="#2E3A62" />
    {[...Array(7)].map((_, r) => [...Array(5)].map((__, c) => {
      const yy = -570 + r * 76, k = (r + 0.5) / 7, half = 190 + 40 * k, xx = -half + 30 + c * ((half * 2 - 60) / 5);
      const on = rnd(r * 13 + c * 7) < 0.7 * lit;
      return <rect key={`${r}${c}`} x={xx} y={yy} width={(half * 2 - 60) / 5 - 16} height={46} rx={4} fill={on ? C.amber : '#232C4E'} opacity={on ? 0.9 - 0.25 * (Math.floor(frame / 20 + r * c) % 7 === 0 ? 1 : 0) : 1} stroke={INK} strokeWidth={4} />;
    }))}
    <path d="M-230,0 L-190,-620 L190,-620 L230,0 Z" fill="none" {...o} />
    <rect x={-170} y={-706} width={340} height={78} rx={10} fill="#141826" {...o} />
    {logo && <path d="M-132,-667 l14,-14 l14,14 l-14,14 Z" fill={C.gold} />}
    <text x={logo ? 18 : 0} y={-651} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={44} fill={C.gold} letterSpacing={4}>{sign}</text>
    <rect x={-50} y={-96} width={100} height={96} rx={6} fill="#141826" {...o} />
    <path d="M0,-96 L0,0" stroke={INK} strokeWidth={5} />
  </g>
);

// Vault door. Origin = centre.
export const VaultDoor: React.FC<{ x: number; y: number; s?: number; spin?: number }> = ({ x, y, s = 1, spin = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-210} y={-230} width={420} height={460} rx={26} fill="#5B6485" {...o} />
    <circle r={170} fill="#8C96B4" {...o} /><circle r={170} fill="none" stroke="#fff" strokeWidth={6} opacity={0.18} strokeDasharray="120 900" transform="rotate(-120)" />
    <path d="M40,-165 A170,170 0 0 1 40,165 A210,210 0 0 0 40,-165 Z" fill="#717B9B" />
    <circle r={170} fill="none" {...o} />
    {[...Array(8)].map((_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 4) * 140} cy={Math.sin((i * Math.PI) / 4) * 140} r={11} fill="#454D6B" stroke={INK} strokeWidth={4} />)}
    <g transform={`rotate(${spin})`}>
      {[0, 60, 120].map((a) => <rect key={a} x={-92} y={-10} width={184} height={20} rx={10} fill="#D8DDEA" stroke={INK} strokeWidth={5} transform={`rotate(${a})`} />)}
      <circle r={34} fill="#D8DDEA" {...o} /><circle r={12} fill={INK} />
    </g>
  </g>
);

// Big key. Origin = centre of the bow (the ring).
export const KeyProp: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = C.gold }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,40 L0,230 M0,170 L44,170 M0,214 L56,214" stroke={INK} strokeWidth={34} strokeLinecap="round" />
    <path d="M0,40 L0,230 M0,170 L44,170 M0,214 L56,214" stroke={color} strokeWidth={21} strokeLinecap="round" />
    <circle r={56} fill={color} {...o} /><circle r={24} fill={shade(color, -0.55)} {...o} />
    <path d="M-36,-26 Q-20,-46 6,-46" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.7} />
  </g>
);

// A rubber stamp mark (text in a rounded box), slams in at `at`.
export const Stamp: React.FC<{ x: number; y: number; text: string; at: number; frame: number; color?: string; rot?: number; size?: number }> = ({ x, y, text, at, frame, color = C.green, rot = -8, size = 54 }) => {
  if (frame < at) return null;
  const t = clamp((frame - at) / 5), k = lerp(2.4, 1, E.out(t)) * (1 + 0.05 * Math.sin(clamp((frame - at - 5) / 6) * Math.PI));
  const w = text.length * size * 0.62 + 50;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`} opacity={clamp(t * 2)}>
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.56} rx={12} fill="none" stroke={color} strokeWidth={9} />
      <rect x={-w / 2 + 10} y={-size * 0.78 + 10} width={w - 20} height={size * 1.56 - 20} rx={6} fill="none" stroke={color} strokeWidth={3} />
      <text x={0} y={size * 0.34} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={size} fill={color} letterSpacing={3}>{text}</text>
    </g>
  );
};

// Permission slip. Origin = centre.
export const Slip: React.FC<{ x: number; y: number; n: number | string; s?: number; rot?: number; mark?: 'none' | 'yes' | 'no'; glow?: number }> = ({ x, y, n, s = 1, rot = 0, mark = 'none', glow = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {glow > 0 && <rect x={-104} y={-134} width={208} height={268} rx={18} fill={C.green} opacity={0.45 * glow} />}
    <rect x={-90} y={-120} width={180} height={240} rx={8} fill="#FBF7EE" {...o} />
    <rect x={-90} y={-120} width={180} height={44} rx={8} fill={C.blueDark} {...o} />
    <text x={0} y={-88} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={21} fill="#fff" letterSpacing={2}>PERMISSION</text>
    <text x={0} y={-34} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill={INK}>No. {n}</text>
    <path d="M-64,-8 L64,-8 M-64,14 L40,14 M-64,36 L56,36" stroke="#C9C2B2" strokeWidth={6} strokeLinecap="round" />
    <path d="M-64,92 L64,92" stroke={INK} strokeWidth={3} />
    {mark === 'yes' && <><path d="M-56,84 q14,-34 24,-6 q10,24 22,-10 q8,-22 20,6 q10,18 34,-14" fill="none" stroke={C.blueDark} strokeWidth={6} strokeLinecap="round" /><circle cx={56} cy={-36} r={22} fill={C.green} stroke={INK} strokeWidth={5} /><path d="M46,-36 l8,9 l14,-17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></>}
    {mark === 'no' && <path d="M-40,58 L40,104 M40,58 L-40,104" stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={0.85} />}
  </g>
);

// Stopwatch. Origin = centre of the dial. t = 0..1 sweep of the hand.
export const Stopwatch: React.FC<{ x: number; y: number; s?: number; t: number; label?: string }> = ({ x, y, s = 1, t, label }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-16} y={-150} width={32} height={34} rx={6} fill="#8C96B4" {...o} /><rect x={-30} y={-168} width={60} height={24} rx={8} fill="#D8DDEA" {...o} />
    <circle r={120} fill="#D8DDEA" {...o} /><circle r={96} fill="#FBF7EE" {...o} />
    <path d={`M0,0 L0,-96 A96,96 0 ${t > 0.5 ? 1 : 0} 1 ${Math.sin(t * Math.PI * 2) * 96},${-Math.cos(t * Math.PI * 2) * 96} Z`} fill={C.red} opacity={0.3} />
    {[...Array(12)].map((_, i) => <path key={i} d="M0,-92 L0,-78" stroke={INK} strokeWidth={i % 3 ? 4 : 7} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
    <path d="M0,10 L0,-80" stroke={C.red} strokeWidth={8} strokeLinecap="round" transform={`rotate(${t * 360})`} /><circle r={11} fill={INK} />
    {label && <Txt x={0} y={176} size={56} font={SANS} weight={900} fill="#fff">{label}</Txt>}
  </g>
);

// Mouse cursor arrow. Origin = tip. click 0..1 shows a ripple.
export const Cursor: React.FC<{ x: number; y: number; s?: number; click?: number }> = ({ x, y, s = 1, click = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {click > 0 && click < 1 && <circle r={10 + click * 50} fill="none" stroke={C.gold} strokeWidth={8 * (1 - click)} opacity={1 - click} />}
    <path d="M0,0 L0,62 L16,48 L28,76 L42,70 L30,42 L52,42 Z" fill="#fff" {...o} transform={`scale(${1 - 0.12 * Math.sin(clamp(click) * Math.PI)})`} />
  </g>
);

// Money counter: digits roll up to `value` by `k` 0..1
export const fmtMoney = (v: number) => '$' + Math.round(v).toLocaleString('en-US');

// A flying thing on a ballistic arc: returns x, y, rot at local time t (frames) for a seed.
export function toss(t: number, x0: number, y0: number, vx: number, vy: number, g = 0.9) {
  return { x: x0 + vx * t, y: y0 + vy * t + 0.5 * g * t * t, rot: t * (vx > 0 ? 9 : -9) };
}

// Simple pot plant for foregrounds. Origin = bottom centre of the pot.
export const Plant: React.FC<{ x: number; y: number; s?: number; frame?: number }> = ({ x, y, s = 1, frame = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-50, -24, 0, 24, 50].map((a, i) => <path key={i} d="M0,-60 Q-26,-150 0,-250 Q26,-150 0,-60 Z" transform={`rotate(${a + Math.sin(frame * 0.035 + i * 1.3) * 2.2} 0 -60)`} fill={i % 2 ? '#2F7F58' : '#3E9B6A'} {...o} />)}
    <path d="M-60,-70 L60,-70 L46,0 L-46,0 Z" fill="#D9825B" {...o} /><rect x={-68} y={-86} width={136} height={24} rx={8} fill="#E79A72" {...o} />
  </g>
);

// Desk lamp. Origin = base centre. The head points down-left.
export const Lamp: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = C.red }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,-10 L30,-170 L-60,-250" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M0,-10 L30,-170 L-60,-250" fill="none" stroke="#8C96B4" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-110,-290 L-40,-300 L-20,-220 L-140,-200 Z" fill={color} {...o} /><ellipse cx={-80} cy={-208} rx={62} ry={14} fill={C.amber} {...o} transform="rotate(-9 -80 -208)" />
    <rect x={-56} y={-14} width={112} height={18} rx={8} fill="#454D6B" {...o} />
  </g>
);
