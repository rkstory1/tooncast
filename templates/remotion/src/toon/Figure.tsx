// Toon character rig. Origin = the ground between the feet, y grows downward (SVG), so "up" is negative.
// Everything is driven by numbers in a pose object, so any part can be keyframed with kfPose().
import React from 'react';
import { C, INK, P, clamp, lerp, noise, rnd, shade } from './core';

export type Hair = 'short' | 'side' | 'bun' | 'long' | 'curly' | 'bob' | 'bald' | 'spiky';
export type Look = {
  skin?: string; hair?: Hair; hairColor?: string; top?: string; bottom?: string; shoe?: string;
  glasses?: boolean; tie?: string; hoodie?: boolean; headset?: boolean; beard?: boolean; badge?: string; collar?: string;
  beanie?: string; mask?: boolean; stripes?: string; suit?: string; seed?: number;
};

// Default pose: standing, arms relaxed.
export const REST: P = {
  lean: 0, squash: 1, hipY: 0, headTilt: 0, headX: 0, headY: 0, turn: 0, eyeX: 0, eyeY: 0, blink: -1, wide: 1,
  browL: 0, browR: 0, browY: 0, smile: 0.35, open: 0, mouthW: 1, talk: 0,
  lhx: -78, lhy: -128, rhx: 78, rhy: -128, lBend: 0, rBend: 0,
  lfx: -30, lfy: 0, rfx: 30, rfy: 0, lKnee: 0, rKnee: 0,
};

const OW = 6.5; // outline weight
function ik(sx: number, sy: number, hx: number, hy: number, l1: number, l2: number, bend: number, side = 1) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 0.001; const max = l1 + l2 - 0.5;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; hx = sx + dx; hy = sy + dy; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const mx = sx + (dx * a) / d, my = sy + (dy * a) / d;
  const sol = (b: number) => ({ ex: mx - (b * h * dy) / d, ey: my + (b * h * dx) / d });
  // bend 0 = natural: the joint goes outward first, then downward
  let b = bend;
  if (!b) { const p1 = sol(1), p2 = sol(-1); b = side * p1.ex + 0.45 * p1.ey >= side * p2.ex + 0.45 * p2.ey ? 1 : -1; }
  return { ...sol(b), hx, hy };
}
// rubber-hose limb: a quadratic curve that passes through the joint
const hose = (sx: number, sy: number, ex: number, ey: number, hx: number, hy: number) => {
  const mx = (sx + hx) / 2, my = (sy + hy) / 2, cx = ex + (ex - mx) * 0.62, cy = ey + (ey - my) * 0.62;
  return `M${sx.toFixed(1)},${sy.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}`;
};
const Limb: React.FC<{ d: string; w: number; fill: string }> = ({ d, w, fill }) => (
  <>
    <path d={d} stroke={INK} strokeWidth={w + OW * 2} strokeLinecap="round" fill="none" />
    <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" fill="none" />
  </>
);

const R = 76; // head radius
const HAIR_BACK: Partial<Record<Hair, string>> = {
  long: 'M-86,-6 Q-94,-94 0,-94 Q94,-94 86,-6 L94,74 Q66,92 48,62 L-48,62 Q-66,92 -94,74 Z',
  bob: 'M-88,-6 Q-94,-94 0,-94 Q94,-94 88,-6 L90,34 Q70,58 50,40 L-50,40 Q-70,58 -90,34 Z',
  bun: 'M-22,-80 a26,26 0 1,1 44,0 Z',
};
const HAIR_FRONT: Partial<Record<Hair, string>> = {
  short: 'M-79,-6 Q-90,-86 0,-88 Q90,-86 79,-6 Q66,-40 26,-46 Q-28,-50 -79,-6 Z',
  side: 'M-80,2 Q-92,-88 0,-90 Q92,-86 80,6 Q72,-28 44,-46 Q-6,-22 -60,-40 Q-74,-24 -80,2 Z',
  bun: 'M-79,-6 Q-90,-86 0,-88 Q90,-86 79,-6 Q60,-48 0,-52 Q-60,-48 -79,-6 Z',
  long: 'M-80,-2 Q-92,-88 0,-90 Q92,-88 80,-2 Q64,-44 10,-50 Q-20,-30 -80,-2 Z',
  bob: 'M-80,0 Q-92,-88 0,-90 Q92,-88 80,0 Q58,-40 -6,-48 Q-40,-36 -80,0 Z',
  spiky: 'M-78,-8 L-90,-52 L-62,-58 L-64,-96 L-30,-76 L-8,-110 L14,-78 L46,-100 L50,-64 L84,-62 L78,-8 Q60,-44 20,-46 Q-30,-48 -78,-8 Z',
};

export const Figure: React.FC<{
  look?: Look; pose?: P; x?: number; y?: number; s?: number; flip?: boolean; frame?: number; back?: boolean;
  life?: number; shadow?: boolean; boil?: boolean; holdL?: React.ReactNode; holdR?: React.ReactNode; light?: number;
  hideLegs?: boolean; opacity?: number;
}> = ({ look = {}, pose = {}, x = 0, y = 0, s = 1, flip, frame = 0, back, life = 1, shadow = true, boil = true, holdL, holdR, light = -1, hideLegs, opacity = 1 }) => {
  const p: P = { ...REST, ...pose };
  const seed = look.seed ?? 1;
  const skin = look.skin || C.skinA, top = look.suit || look.top || C.blue, bottom = look.bottom || C.slate, shoe = look.shoe || INK;
  const hairC = look.hairColor || '#3A2A22';
  // life: breathing, micro sway, blinking
  const t = frame / 30;
  const breath = Math.sin(t * 1.9 + seed) * 0.012 * life;
  const sway = noise(t * 0.35, seed) * 1.6 * life;
  let blink = p.blink;
  if (blink < 0) { // automatic blink every 2.5 to 5 s, 4 frames long
    const period = 75 + Math.floor(rnd(seed * 3.1) * 70), ph = (frame + Math.floor(rnd(seed) * period)) % period;
    blink = ph < 2 ? ph / 2 : ph < 3 ? 1 : ph < 5 ? 1 - (ph - 3) / 2 : 0;
  }
  const talk = clamp(p.talk);
  // mouth flaps about 4 times a second and holds each shape for 2 frames ("on twos"), like hand-drawn lip sync
  const tf = Math.floor(frame / 2) * 2;
  const talkOpen = talk > 0.01 ? clamp(0.12 + 0.88 * Math.abs(Math.sin(tf * 0.42 + seed)) * (0.55 + 0.45 * Math.abs(Math.sin(tf * 0.13 + seed * 2)))) * talk : 0;
  const open = clamp(Math.max(p.open, talkOpen));
  const nod = talk * Math.sin(frame * 0.21 + seed) * 2.2;

  const sq = p.squash * (1 + breath), sqx = 1 / Math.sqrt(Math.max(0.2, p.squash));
  const hip = { x: 0, y: -116 + p.hipY };
  // torso leans around the hips
  const lr = (p.lean + sway) * (Math.PI / 180), cs = Math.cos(lr), sn = Math.sin(lr);
  const T = (px: number, py: number) => ({ x: hip.x + px * cs - py * sn, y: hip.y + px * sn + py * cs }); // torso space -> body space
  const shL = T(-50, -128), shR = T(50, -128), neck = T(0, -150);
  const aL = ik(shL.x, shL.y, p.lhx, p.lhy, 68, 66, p.lBend, -1);
  const aR = ik(shR.x, shR.y, p.rhx, p.rhy, 68, 66, p.rBend, 1);
  const hpL = { x: hip.x - 26, y: hip.y + 4 }, hpR = { x: hip.x + 26, y: hip.y + 4 };
  const gL = ik(hpL.x, hpL.y, p.lfx, p.lfy - 8, 53, 52, p.lKnee, -1), gR = ik(hpR.x, hpR.y, p.rfx, p.rfy - 8, 53, 52, p.rKnee, 1);
  const tx = p.turn * 24, sp = 1 - Math.abs(p.turn) * 0.22; // head turn: features slide and squeeze
  const headRot = p.headTilt + nod + sway * 0.6;
  const hx = neck.x + p.headX, hy = neck.y - 70 + p.headY;
  const eyeY = -6 + p.eyeY * 4, eyeDX = p.eyeX * 5;
  const eyeRy = Math.max(1.3, 11 * p.wide * (1 - blink)), eyeRx = 7.6 * p.wide;
  const id = `fg${seed}${Math.round(x)}${Math.round(y)}`;
  const torsoD = 'M-54,-124 Q-62,-150 -30,-152 L30,-152 Q62,-150 54,-124 L64,-22 Q64,8 30,8 L-30,8 Q-64,8 -64,-22 Z';
  const mW = 17 * p.mouthW;

  const face = !back && (
    <g transform={`translate(${tx},0)`}>
      {look.mask && <path d={`M${-70 * sp},-20 Q0,-34 ${70 * sp},-20 L${70 * sp},10 Q0,22 ${-70 * sp},10 Z`} fill={INK} />}
      {[-1, 1].map((side) => {
        const ex = side * 25 * sp + eyeDX, by = eyeY - 26 - p.browY, ba = (side < 0 ? p.browL : p.browR) * side;
        return (
          <g key={side}>
            {look.mask ? (
              <><ellipse cx={ex - eyeDX * 0.4} cy={eyeY} rx={13} ry={Math.max(1.5, 11 * p.wide * (1 - blink))} fill="#fff" /><circle cx={ex + eyeDX * 0.6} cy={eyeY + p.eyeY * 2} r={blink > 0.6 ? 0 : 5} fill={INK} /></>
            ) : (
              <><ellipse cx={ex} cy={eyeY} rx={eyeRx} ry={eyeRy} fill={INK} />{blink < 0.5 && <circle cx={ex + 2.4} cy={eyeY - 3.6} r={2.4 * p.wide} fill="#fff" />}</>
            )}
            {!look.mask && <path d={`M${ex - 12},${by} L${ex + 12},${by}`} transform={`rotate(${ba} ${ex} ${by})`} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />}
          </g>
        );
      })}
      {look.glasses && <g fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth={5}><circle cx={-25 * sp} cy={eyeY - p.eyeY * 4} r={19} /><circle cx={25 * sp} cy={eyeY - p.eyeY * 4} r={19} /><path d={`M${-6 * sp},${eyeY - 2} Q0,${eyeY - 8} ${6 * sp},${eyeY - 2}`} fill="none" /></g>}
      {look.beard && <path d={`M-52,14 Q-50,66 0,70 Q50,66 52,14 Q30,34 0,30 Q-30,34 -52,14 Z`} fill={hairC} stroke={INK} strokeWidth={OW - 1.5} strokeLinejoin="round" />}
      {open > 0.08 ? (
        <g transform={`translate(0,${32})`}>
          <path d={`M${-mW},0 Q0,${-4 + p.smile * 3} ${mW},0 Q${mW * 0.9},${open * 26} 0,${open * 28} Q${-mW * 0.9},${open * 26} ${-mW},0 Z`} fill="#5A1E2A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {open > 0.4 && <ellipse cx={0} cy={open * 20} rx={mW * 0.5} ry={open * 6} fill="#E8798C" />}
        </g>
      ) : (
        <path d={`M${-mW},${32 - p.smile * 5} Q0,${32 + p.smile * 15} ${mW},${32 - p.smile * 5}`} stroke={INK} strokeWidth={5.5} strokeLinecap="round" fill="none" />
      )}
      {!look.mask && !look.beard && <g opacity={0.5} fill={C.pink}><ellipse cx={-44 * sp} cy={20} rx={9} ry={6} /><ellipse cx={44 * sp} cy={20} rx={9} ry={6} /></g>}
    </g>
  );

  const hair = look.beanie ? 'bald' : look.hair || 'short';
  return (
    <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`} opacity={opacity}>
      {shadow && <ellipse cx={0} cy={4} rx={86} ry={15} fill="#000" opacity={0.22} />}
      <g filter={boil ? `url(#boil${s > 1.5 ? 'L' : ''}${Math.floor(frame / 4) % 3})` : undefined}>
        <g transform={`scale(${sqx},${sq})`}>
          <defs><clipPath id={`${id}h`}><circle cx={0} cy={0} r={R} /></clipPath><clipPath id={`${id}t`}><path d={torsoD} /></clipPath></defs>
          {!hideLegs && <>
            <Limb d={hose(hpL.x, hpL.y, gL.ex, gL.ey, gL.hx, gL.hy)} w={25} fill={bottom} />
            <Limb d={hose(hpR.x, hpR.y, gR.ex, gR.ey, gR.hx, gR.hy)} w={25} fill={bottom} />
            <ellipse cx={p.lfx - 8} cy={p.lfy - 9} rx={25} ry={13} fill={shoe} stroke={INK} strokeWidth={OW} />
            <ellipse cx={p.rfx + 8} cy={p.rfy - 9} rx={25} ry={13} fill={shoe} stroke={INK} strokeWidth={OW} />
          </>}
          {/* torso */}
          <g transform={`translate(${hip.x},${hip.y}) rotate(${p.lean + sway})`}>
            <path d={torsoD} fill={top} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
            <g clipPath={`url(#${id}t)`}>
              <path d={`M${light < 0 ? 14 : -14},-160 L${light < 0 ? 80 : -80},-160 L${light < 0 ? 80 : -80},20 L${light < 0 ? 30 : -30},20 Q${light < 0 ? 44 : -44},-60 ${light < 0 ? 14 : -14},-160 Z`} fill={shade(top, -0.22)} />
              {look.stripes && [-120, -92, -64, -36, -8].map((yy) => <rect key={yy} x={-70} y={yy} width={140} height={13} fill={look.stripes} opacity={0.9} />)}
              {look.suit && <><path d="M-22,-152 L0,-96 L22,-152 Z" fill="#fff" /><path d="M-24,-154 L0,-92 L-40,-110 Z M24,-154 L0,-92 L40,-110 Z" fill={shade(top, -0.3)} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></>}
              {look.collar && <path d="M-26,-154 L0,-124 L26,-154 Z" fill={look.collar} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
              {look.tie && <path d="M-7,-140 L7,-140 L11,-84 L0,-68 L-11,-84 Z" fill={look.tie} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
              {look.hoodie && <><path d="M-8,-146 L-12,-96 M8,-146 L12,-96" stroke={INK} strokeWidth={4} strokeLinecap="round" /><path d="M-34,-40 L34,-40 L28,-8 L-28,-8 Z" fill={shade(top, -0.14)} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></>}
              {look.badge && <><path d="M-26,-150 L4,-92 M26,-150 L4,-92" stroke={look.badge} strokeWidth={4} /><rect x={-10} y={-94} width={28} height={36} rx={4} fill="#fff" stroke={INK} strokeWidth={4} /><rect x={-4} y={-86} width={16} height={12} rx={2} fill={look.badge} /></>}
            </g>
            <path d={torsoD} fill="none" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
          </g>
          {/* head */}
          <g transform={`translate(${hx},${hy}) rotate(${headRot} 0 ${R})`}>
            {HAIR_BACK[hair] && <path d={HAIR_BACK[hair]} transform={`translate(${-tx * 0.3},0)`} fill={hairC} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />}
            {look.hoodie && back && <path d="M-60,60 Q0,96 60,60 L44,84 L-44,84 Z" fill={top} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />}
            <circle cx={0} cy={0} r={R} fill={back ? (hair === 'bald' ? skin : hairC) : shade(skin, -0.2)} stroke={INK} strokeWidth={OW} />
            {!back && <g clipPath={`url(#${id}h)`}><circle cx={light * 15} cy={-9} r={R} fill={skin} /></g>}
            {back && hair !== 'bald' && <path d="M-60,44 Q-40,76 0,78 Q40,76 60,44 Q30,58 0,56 Q-30,58 -60,44 Z" fill={skin} clipPath={`url(#${id}h)`} />}
            <circle cx={0} cy={0} r={R} fill="none" stroke={INK} strokeWidth={OW} />
            {face}
            {!back && hair === 'curly' && <g fill={hairC} stroke={INK} strokeWidth={OW}>{[[-66, -34, 26], [-40, -66, 30], [0, -80, 32], [40, -66, 30], [66, -34, 26]].map(([cx, cy, r], i) => <circle key={i} cx={cx - tx * 0.3} cy={cy} r={r} />)}<path d="M-70,-30 Q0,-70 70,-30 Q40,-96 0,-96 Q-40,-96 -70,-30 Z" stroke="none" /></g>}
            {!back && HAIR_FRONT[hair] && <path d={HAIR_FRONT[hair]} transform={`translate(${-tx * 0.3},0)`} fill={hairC} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />}
            {look.beanie && <g transform={`translate(${-tx * 0.2},0)`}><path d="M-80,-18 Q-84,-98 0,-100 Q84,-98 80,-18 Z" fill={look.beanie} stroke={INK} strokeWidth={OW} strokeLinejoin="round" /><rect x={-86} y={-34} width={172} height={26} rx={12} fill={shade(look.beanie, 0.16)} stroke={INK} strokeWidth={OW} /></g>}
            {look.headset && <g><path d="M-82,-4 Q-86,-96 0,-98 Q86,-96 82,-4" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d="M-82,-4 Q-86,-96 0,-98 Q86,-96 82,-4" fill="none" stroke={C.steel} strokeWidth={5} strokeLinecap="round" /><rect x={-96} y={-18} width={24} height={44} rx={10} fill={C.steel} stroke={INK} strokeWidth={OW - 1} /><rect x={72} y={-18} width={24} height={44} rx={10} fill={C.steel} stroke={INK} strokeWidth={OW - 1} />{!back && <><path d={`M-84,22 Q-80,52 ${-30 + tx},46`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /><circle cx={-28 + tx} cy={46} r={7} fill={INK} /></>}</g>}
          </g>
          {/* arms on top */}
          <Limb d={hose(shL.x, shL.y, aL.ex, aL.ey, aL.hx, aL.hy)} w={21} fill={top} />
          <Limb d={hose(shR.x, shR.y, aR.ex, aR.ey, aR.hx, aR.hy)} w={21} fill={top} />
          <g transform={`translate(${aL.hx},${aL.hy})`}>{holdL}<circle r={15.5} fill={skin} stroke={INK} strokeWidth={OW} /></g>
          <g transform={`translate(${aR.hx},${aR.hy})`}>{holdR}<circle r={15.5} fill={skin} stroke={INK} strokeWidth={OW} /></g>
        </g>
      </g>
    </g>
  );
};

// A walk cycle: returns pose numbers for a given phase (0..1 per two steps). stride in px.
export function walk(phase: number, stride = 46): P {
  const a = phase * Math.PI * 2, lift = (v: number) => Math.max(0, v);
  return {
    lfx: -18 + Math.cos(a) * stride, lfy: -lift(Math.sin(a)) * 26, rfx: 18 - Math.cos(a) * stride, rfy: -lift(-Math.sin(a)) * 26,
    lhx: -70 - Math.cos(a) * 34, lhy: -132 + Math.abs(Math.cos(a)) * 8, rhx: 70 + Math.cos(a) * 34, rhy: -132 + Math.abs(Math.cos(a)) * 8,
    hipY: -Math.abs(Math.sin(a)) * 7, lean: 4, lKnee: -1, rKnee: -1,
  };
}

// Cast: fixed looks so every character is recognisable across scenes.
export const CAST: Record<string, Look> = {
  engA: { skin: C.skinB, hair: 'curly', hairColor: '#2B2230', top: '#3E7C6B', bottom: '#2C3550', glasses: true, badge: C.gold, seed: 3 },
  engB: { skin: C.skinA, hair: 'side', hairColor: '#7A4A2B', top: '#4B6FD8', bottom: '#2C3550', hoodie: true, seed: 7 },
  engC: { skin: C.skinC, hair: 'bun', hairColor: '#1E1A22', top: '#C96A8B', bottom: '#2C3550', badge: C.gold, seed: 11 },
  recruiter: { skin: C.skinA, hair: 'bob', hairColor: '#C8553D', top: '#F2B631', bottom: '#2C3550', collar: '#fff', seed: 13 },
  ceo: { skin: C.skinB, hair: 'short', hairColor: '#2A2A33', suit: '#2B3350', tie: C.red, bottom: '#1F2538', seed: 17 },
  thief: { skin: C.skinA, beanie: '#23232E', mask: true, top: '#2A2A36', stripes: '#3A3A4A', bottom: '#1D1D27', seed: 23 },
  thief2: { skin: C.skinC, beanie: '#23232E', mask: true, top: '#2A2A36', stripes: '#3A3A4A', bottom: '#1D1D27', headset: true, seed: 29 },
  teller: { skin: C.skinB, hair: 'long', hairColor: '#40261C', top: '#E9EDF5', bottom: '#2C3550', tie: C.gold, seed: 31 },
  guard: { skin: C.skinD, hair: 'bald', top: '#35518F', bottom: '#1F2538', badge: C.gold, seed: 37 },
  customer: { skin: C.skinC, hair: 'spiky', hairColor: '#1E1A22', top: '#E07A3F', bottom: '#3B4466', seed: 41 },
  analyst: { skin: C.skinA, hair: 'long', hairColor: '#E3C16B', top: '#7C6CF0', bottom: '#2C3550', glasses: true, seed: 43 },
  agent: { skin: C.skinB, hair: 'short', hairColor: '#3A2A22', suit: '#1F2538', tie: '#35518F', bottom: '#1F2538', seed: 47 },
};
