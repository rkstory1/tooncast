// The demo film, "The Coffee Machine Heist", parts 1 and 2: the bank at night, forty floors, the guard, the vault,
// the whip across the city and the thief. Every shot is one function; every action sits on a spoken word:
// at(cue(part, 'word')) is the frame where the voice says it.
import React from 'react';
import { kfPose } from './toon/core';
import { Plane, Room, Scene, Spot, Txt, Cone, BRUSH, MONO, SANS } from './toon/stage';
import { Desk, Mug, Tower, VaultDoor, toss } from './toon/props';
import { C, CAST, Clock, E, Figure, Fit, INK, LairBack, LaptopFront, NightSky, OUT, Pile, Shot, Skyline, clamp, cue, kf, lerp, pop, ramp, rnd, typing, useShot } from './kit';

/** a number that counts up, in the mono face */
export const Roll: React.FC<{ x: number; y: number; to: number; k: number; size: number; pre?: string; post?: string; fill?: string; w?: number }> = ({ x, y, to, k, size, pre = '', post = '', fill = C.gold, w = 1500 }) => (
  <Fit x={x} y={y} w={w} size={size} font={MONO} weight={700} fill={fill} stroke={INK} sw={size * 0.12}>{pre + Math.round(to * E.out(clamp(k))).toLocaleString('en-US') + post}</Fit>
);
const Clouds: React.FC<{ f: number; y: number; n?: number; o?: number }> = ({ f, y, n = 5, o = 0.1 }) => (
  <g opacity={o}>{[...Array(n)].map((_, i) => { const x = ((rnd(i * 3 + 1) * 3200 + f * (0.4 + rnd(i) * 0.5)) % 3200) - 600; return <g key={i} transform={`translate(${x},${y + rnd(i * 7) * 260})`}><ellipse rx={220} ry={34} fill="#fff" /><ellipse cx={90} cy={-22} rx={130} ry={30} fill="#fff" /><ellipse cx={-110} cy={-14} rx={110} ry={24} fill="#fff" /></g>; })}</g>
);

// ---------- 1. Night: a crane down from the moon to the tower; the clock flips on "two", the sign lights on "pixel" ----------
export const Night: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const endF = at(end), tTwo = at(cue(1, 'two')), tPix = at(cue(1, 'pixel'));
  const cam = { x: kf(f, [[0, 1240], [endF, 1010, E.inOut]]), y: kf(f, [[0, 250], [endF * 0.75, 520, E.inOut], [endF, 548]]), z: kf(f, [[0, 1.08], [endF, 1.36, E.inOut]]) };
  const sign = 'PIXEL BANK', lit = clamp((f - tPix) / 14) * sign.length;
  return (
    <Scene bg="#0B0E22" cam={cam} vignette={0.6}>
      <Plane depth={3.4}><NightSky moon={[1500, 150]} top="#090B1E" bottom="#2B3570" /><Clouds f={f} y={260} /></Plane>
      <Plane depth={3}><circle cx={300 + f * 2.2} cy={330 - f * 0.5} r={5} fill={Math.floor(f / 8) % 2 ? C.red : '#fff'} /></Plane>
      <Plane depth={2.4}><Skyline y={790} col="#171D42" seed={4} /></Plane>
      <Plane depth={1.7}><Skyline y={910} col="#121737" seed={9} lit /></Plane>
      <Plane>
        <rect x={-600} y={960} width={3200} height={500} fill="#0A0C18" /><path d="M-600,960 L2600,960" stroke={INK} strokeWidth={8} />
        <Spot x={1010} y={300} rx={480} ry={230} color={C.gold} o={0.08 + 0.16 * clamp((f - tPix) / 14)} />
        <Tower x={1010} y={962} s={1.06} sign="" frame={f} lit={0.3} />
        <text x={1010} y={962 - 651 * 1.06} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={46} letterSpacing={4}>
          {sign.split('').map((ch, i) => <tspan key={i} fill={i < lit ? C.gold : '#3A4266'}>{ch}</tspan>)}
        </text>
        {[0, 1].map((i) => <g key={i} transform={`translate(${760 + i * 500},962)`}><rect x={-7} y={-150} width={14} height={150} fill="#232A4E" stroke={INK} strokeWidth={5} /><circle cy={-160} r={20} fill={C.amber} stroke={INK} strokeWidth={5} /><Spot x={0} y={-160} rx={150} color={C.amber} o={0.28} blend="screen" /></g>)}
      </Plane>
      <Clock time={f < tTwo ? '1:59' : '2:00'} ampm="AM" date="TUESDAY NIGHT" f={f} at={tTwo} x={90} y={70} />
    </Scene>
  );
};

// ---------- 2. Forty floors: a tilt up the glass, the floor counter rolls, reflections slide ----------
export const Floors: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const endF = at(end), k = clamp(f / (endF - 4));
  const camY = lerp(820, -420, E.inOut(k)), speed = Math.abs(lerp(820, -420, E.inOut(clamp((f + 1) / (endF - 4)))) - camY);
  return (
    <Scene bg="#0B0E22" cam={{ x: 960, y: camY, z: 1.12 }} vignette={0.6}>
      <Plane depth={3.4}><NightSky moon={[1560, -520]} top="#090B1E" bottom="#2B3570" stars={70} /></Plane>
      <Plane depth={1.8}><Skyline y={1060} col="#141A3A" seed={9} lit /><Clouds f={f * 3} y={-380} o={0.14} /></Plane>
      <Plane blur={Math.min(7, speed * 0.16)}>
        <rect x={470} y={-780} width={980} height={2200} fill="#33427A" stroke={INK} strokeWidth={10} />
        <rect x={1280} y={-780} width={170} height={2200} fill="#28356A" />
        {[...Array(24)].map((_, r) => [...Array(6)].map((__, c) => {
          const on = rnd(r * 13 + c * 7) < 0.3;
          return <rect key={`${r}-${c}`} x={520 + c * 148} y={-740 + r * 88} width={118} height={62} rx={6} fill={on ? C.amber : '#1E2853'} opacity={on ? 0.9 : 1} stroke={INK} strokeWidth={5} />;
        }))}
        {/* light sliding over the glass */}
        <path d={`M470,${300 + camY * 0.6} L1450,${-80 + camY * 0.6} L1450,${40 + camY * 0.6} L470,${420 + camY * 0.6} Z`} fill="#fff" opacity={0.07} />
        <rect x={420} y={-850} width={1080} height={84} rx={12} fill="#141826" stroke={INK} strokeWidth={10} /><Fit x={960} y={-806} w={900} size={56} fill={C.gold} ls={8}>PIXEL BANK</Fit>
      </Plane>
      <g transform="translate(1480,860)"><rect x={-330} y={-110} width={390} height={190} rx={26} fill="#0B0D15" stroke={INK} strokeWidth={8} /><Roll x={-136} y={-30} to={40} k={k} size={120} fill={C.amber} w={330} /><Fit x={-136} y={44} w={330} size={34} fill="#fff" ls={4}>FLOORS OF GLASS</Fit></g>
    </Scene>
  );
};

// ---------- 3. One sleepy guard: a wall of cameras, a nodding head ----------
const Monitor: React.FC<{ x: number; y: number; n: number; f: number }> = ({ x, y, n, f }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-150} y={-95} width={300} height={190} rx={14} fill="#0B0D15" stroke={INK} strokeWidth={8} />
    <rect x={-136} y={-81} width={272} height={162} rx={6} fill="#13233A" />
    {n % 3 === 0 && <><path d="M-136,81 L-40,-10 L40,-10 L136,81 Z" fill="#1C3655" /><rect x={-22} y={-52} width={44} height={42} fill="#0E1A2C" /></>}
    {n % 3 === 1 && <><circle r={52} fill="#2A4468" stroke="#3C5F8C" strokeWidth={6} />{[0, 60, 120].map((a) => <rect key={a} x={-34} y={-4} width={68} height={8} fill="#5E86B8" transform={`rotate(${a})`} />)}</>}
    {n % 3 === 2 && <>{[0, 1, 2, 3].map((i) => <rect key={i} x={-110 + i * 60} y={-30} width={36} height={80} fill="#1C3655" stroke="#3C5F8C" strokeWidth={4} />)}</>}
    <rect x={-136} y={-81 + ((f * 3 + n * 40) % 162)} width={272} height={5} fill="#7CC4F5" opacity={0.25} />
    <Txt x={-126} y={-64} size={18} anchor="start" font={MONO} fill="#7CC4F5">{`CAM 0${n + 1}`}</Txt>
    <circle cx={120} cy={-64} r={7} fill={C.red} opacity={Math.floor((f + n * 5) / 12) % 2 ? 1 : 0.2} />
  </g>
);
export const Guard: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const endF = at(end), nod = Math.sin(f * 0.16);
  const pose = { ...{ turn: 0.25, blink: 1, smile: -0.05, open: 0.25 + 0.2 * Math.max(0, nod), headTilt: 12 + nod * 5, headY: 6 + nod * 5, lean: 6, lhx: -60, lhy: -150, rhx: 70, rhy: -150 } };
  return (
    <Scene bg="#141A33" cam={{ x: kf(f, [[0, 1080], [endF, 900, E.out]]), y: kf(f, [[0, 500], [endF, 560]]), z: kf(f, [[0, 1.05], [endF, 1.34, E.out]]) }} vignette={0.65}>
      <Plane depth={1.6}>
        <Room wall="#222A4E" floor="#141A33" floorY={900} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Monitor key={i} x={1040 + (i % 3) * 330} y={250 + Math.floor(i / 3) * 220} n={i} f={f} />)}
        <Spot x={1370} y={360} rx={640} ry={380} color="#7CC4F5" o={0.22} />
      </Plane>
      <Plane>
        <rect x={640} y={560} width={250} height={330} rx={50} fill="#2C3558" stroke={INK} strokeWidth={6} />
        <Figure look={CAST.guard} pose={pose} x={770} y={960} s={1.2} frame={f} hideLegs shadow={false} />
        <Desk x={300} y={770} w={1320} h={420} color="#5A4A68" />
        <Mug x={1090} y={772} frame={f} color="#E9EDF5" />
        {[0, 1, 2].map((i) => { const t = ((f + i * 12) % 36) / 36; return <Txt key={i} x={880 + t * 70} y={470 - t * 120} size={40 + t * 40} font={BRUSH} fill="#fff" opacity={Math.sin(t * Math.PI) * 0.9}>z</Txt>; })}
      </Plane>
    </Scene>
  );
};

// ---------- 4. The vault: the money counts up on "nine", the steel door swings shut and locks on "steel" ----------
export const Vault: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tNine = at(cue(1, 'nine')), tBehind = at(cue(1, 'behind')), tSteel = at(cue(1, 'steel')), tDoor = at(cue(1, 'door')), endF = at(end);
  const shut = E.inOut(clamp((f - tBehind) / (tSteel - tBehind + 2))), lock = clamp((f - tDoor) / 8);
  const cam = { x: 960, y: kf(f, [[0, 600], [tNine + 10, 520, E.out]]), z: kf(f, [[0, 1.5], [tNine + 10, 1.02, E.out], [endF, 1.1]]) };
  const count = clamp((f - tNine) / Math.max(1, tBehind - tNine));
  return (
    <Scene bg="#10142A" cam={cam} vignette={0.65} shake={f >= tDoor && f < tDoor + 8 ? 7 * (1 - lock) : 0}>
      <Plane depth={1.6}>
        <Room wall="#232B52" floor="#12162C" floorY={900} />
        {[...Array(7)].map((_, i) => <rect key={i} x={-300 + i * 420} y={-300} width={44} height={1200} fill="#1D2548" />)}
      </Plane>
      <Plane>
        {/* the round opening and what is inside */}
        <circle cx={960} cy={540} r={352} fill="#3D4874" stroke={INK} strokeWidth={12} />
        <defs><clipPath id="vin"><circle cx={960} cy={540} r={306} /></clipPath></defs>
        <circle cx={960} cy={540} r={306} fill="#0A0C16" stroke={INK} strokeWidth={10} />
        <g clipPath="url(#vin)">
          <Spot x={960} y={700} rx={420} ry={300} color={C.gold} o={0.55} />
          <Pile x={800} y={850} n={60} r={32} w={420} seed={2} /><Pile x={1120} y={850} n={70} r={32} w={460} seed={8} /><Pile x={960} y={860} n={46} r={36} w={380} seed={5} />
          {[...Array(7)].map((_, i) => { const t = ((f * 2 + i * 23) % 60) / 60; return <path key={i} d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z" fill="#fff" opacity={Math.sin(t * Math.PI)} transform={`translate(${720 + rnd(i) * 480},${520 + rnd(i * 3) * 250}) scale(${0.8 + rnd(i * 5)})`} />; })}
        </g>
        {/* the door: hinged on the left, swings from open (thin) to shut */}
        <g transform={`translate(${lerp(560, 960, shut)},540) scale(${lerp(0.14, 1, shut)},1)`}><VaultDoor x={0} y={0} s={1.78} spin={lock * 200 + f * 0.3 * (1 - shut)} /></g>
        {lock > 0 && [0, 90, 180, 270].map((a) => <rect key={a} x={-26} y={-382} width={52} height={lerp(0, 74, E.out(lock))} rx={10} fill="#D8DDEA" stroke={INK} strokeWidth={7} transform={`translate(960,540) rotate(${a + 45})`} />)}
      </Plane>
      {f >= tNine && <g transform={`translate(960,${lerp(150, 120, clamp((f - tNine) / 10))}) scale(${pop(f, tNine, 10)})`}>
        <Roll x={0} y={0} to={900000000} k={count} size={150} pre="$" w={1500} />
        <Fit x={0} y={98} w={900} size={42} fill="#fff" stroke={INK} sw={9} weight={800}>in the vault tonight</Fit>
      </g>}
      {f >= tDoor + 3 && <g transform={`translate(960,930) scale(${lerp(2.2, 1, E.out(clamp((f - tDoor - 3) / 5)))}) rotate(-5)`}><rect x={-190} y={-52} width={380} height={104} rx={14} fill="#0B0D15" opacity={0.7} /><rect x={-190} y={-52} width={380} height={104} rx={14} fill="none" stroke={C.green} strokeWidth={9} /><Fit x={0} y={4} w={330} size={70} fill={C.green} ls={5}>LOCKED</Fit></g>}
    </Scene>
  );
};

// ---------- 5. Across the city: a whip pan, blurred, that lands on one lit window and dives in ----------
export const Whip: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const endF = at(end), k = clamp(f / (endF - 8)), x = lerp(700, 4300, E.inOut(k));
  const dive = clamp((f - (endF - 9)) / 9), blur = Math.sin(k * Math.PI) * 16;
  return (
    <Scene bg="#0B0E22" cam={{ x: lerp(x, 4430, E.in(dive)), y: lerp(560, 470, E.in(dive)), z: lerp(1.05, 5.5, E.in(dive)) }} vignette={0.6}>
      <Plane depth={3.4}><NightSky moon={[2600, 160]} top="#090B1E" bottom="#2B3570" stars={90} /></Plane>
      <Plane depth={2.2} blur={blur * 0.5}><Skyline y={790} col="#171D42" seed={4} /><g transform="translate(3420,0)"><Skyline y={790} col="#171D42" seed={6} /></g></Plane>
      <Plane depth={1} blur={blur}>
        <Skyline y={900} col="#121737" seed={9} lit /><g transform="translate(3420,0)"><Skyline y={900} col="#121737" seed={12} lit /></g>
        <rect x={-600} y={990} width={6400} height={500} fill="#0A0C18" />
        {/* the hideout: one tall dark building with a single purple window */}
        <rect x={4260} y={330} width={340} height={900} fill="#0F1230" stroke={INK} strokeWidth={8} />
        <rect x={4370} y={420} width={120} height={100} rx={8} fill="#8E6CF0" stroke={INK} strokeWidth={6} /><Spot x={4430} y={470} rx={260} color="#8E6CF0" o={0.5} blend="screen" />
      </Plane>
      {blur > 2 && [...Array(9)].map((_, i) => <rect key={i} x={-200 + ((i * 337 + f * 190) % 2300)} y={120 + i * 96} width={420} height={5} rx={2} fill="#fff" opacity={0.1 * (blur / 16)} />)}
    </Scene>
  );
};

// ---------- 6. The thief: knuckles on "cracks", a drill and dynamite thrown away, the email flies on "email" ----------
const ToolCard: React.FC<{ kind: 'drill' | 'boom'; from: number; to: number; y: number; inAt: number; xAt: number; f: number }> = ({ kind, from, to, y, inAt, xAt, f }) => {
  if (f < inAt) return null;
  const fall = Math.max(0, f - xAt - 9), th = toss(fall, 0, 0, kind === 'drill' ? -7 : 7, -16, 1.6), dx = th.x, dy = th.y;
  const x = lerp(from, to, E.back(clamp((f - inAt) / 10))) + dx;
  return (
    <g transform={`translate(${x},${y + dy}) rotate(${(kind === 'drill' ? -5 : 5) + fall * (kind === 'drill' ? -3 : 3)})`}>
      <rect x={-190} y={-170} width={380} height={340} rx={30} fill="#FBF7EE" {...OUT} strokeWidth={9} />
      {kind === 'drill' ? <g transform="translate(-10,-20) rotate(-10)">
        <rect x={-120} y={-50} width={200} height={100} rx={22} fill={C.gold} {...OUT} strokeWidth={8} /><rect x={-70} y={40} width={70} height={100} rx={16} fill={C.goldDark} {...OUT} strokeWidth={8} /><path d="M80,-16 L176,-6 L176,6 L80,16 Z" fill="#C9CFDD" {...OUT} strokeWidth={6} />
      </g> : <g transform="translate(0,10)">
        {[-56, 0, 56].map((sx, i) => <rect key={i} x={sx - 24} y={-80} width={48} height={170} rx={10} fill={C.red} {...OUT} strokeWidth={8} />)}
        <rect x={-92} y={-20} width={184} height={34} rx={8} fill="#2A2238" {...OUT} strokeWidth={6} /><path d="M0,-80 Q10,-120 40,-124" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M0,-16 L5,-5 L16,0 L5,5 L0,16 L-5,5 L-16,0 L-5,-5 Z" fill={C.amber} transform={`translate(42,-126) scale(${1.2 + 0.5 * Math.sin(f * 1.3)})`} />
      </g>}
      <Fit x={0} y={-128} w={320} size={34} fill={INK} ls={3}>{kind === 'drill' ? 'NO DRILL' : 'NO DYNAMITE'}</Fit>
      <path d="M-150,-120 L150,140 M150,-120 L-150,140" stroke={C.red} strokeWidth={30} strokeLinecap="round" opacity={clamp((f - xAt) / 4)} />
    </g>
  );
};
export const Thief: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tCrack = at(cue(2, 'cracks')), tDrill = at(cue(2, 'drill')), tDyn = at(cue(2, 'dynamite')), tJust = at(cue(2, 'just')), tMail = at(cue(2, 'email')), endF = at(end);
  const cam = { x: kf(f, [[0, 960], [tJust, 960], [tMail, 960]]), y: kf(f, [[0, 560], [tDrill - 6, 600], [tJust, 560, E.inOut], [tMail + 2, 640, E.inOut]]), z: kf(f, [[0, 1.5], [tCrack + 6, 1.34, E.out], [tDrill - 4, 1.04, E.inOut], [tJust, 1.04], [tMail + 2, 1.24, E.inOut]]) };
  const base = kfPose(f, [
    [0, { smile: 0.5, eyeY: 0.3, lhx: -70, lhy: -160, rhx: 70, rhy: -160 }],
    [tCrack - 5, { smile: 0.9, lhx: -40, lhy: -262, rhx: 40, rhy: -262, headTilt: -4 }, E.out],
    [tCrack, { lhx: -12, lhy: -264, rhx: 12, rhy: -264, headTilt: 5, browL: -6, browR: 8 }, E.back],
    [tCrack + 12, { lhx: -16, lhy: -262, rhx: 16, rhy: -262 }],
    [tDrill - 6, { lhx: -70, lhy: -170, rhx: 70, rhy: -170, turn: -0.5, eyeX: -0.9, headTilt: 0 }, E.inOut],
    [tDrill + 8, { turn: -0.5, eyeX: -0.9, smile: 0.2 }],
    [tDyn - 4, { turn: 0.5, eyeX: 0.9 }, E.inOut],
    [tDyn + 8, { turn: 0.5, eyeX: 0.9, smile: 0.2 }],
    [tJust, { turn: 0, eyeX: 0, eyeY: 0.6, smile: 1, lhx: -62, lhy: -172, rhx: 62, rhy: -172 }, E.inOut],
    [tMail - 7, { rhx: 150, rhy: -330, wide: 1.2, headTilt: -5 }, E.back],
    [tMail, { rhx: 40, rhy: -170, lean: 6, headTilt: 4 }, E.in],
  ]);
  const pose = f > tJust && f < tMail - 8 ? typing(base, f) : base;
  const fly = clamp((f - tMail) / Math.max(1, endF - tMail)), ek = E.in(fly);
  return (
    <Scene bg="#171425" cam={cam} vignette={0.65}>
      <Plane depth={1.7}><LairBack f={f} /></Plane>
      <Plane>
        <Figure look={CAST.thief} pose={pose} x={960} y={985} s={1.5} frame={f} hideLegs shadow={false} />
        <Spot x={960} y={560} rx={440} ry={340} color="#7CC4F5" o={0.32} blend="screen" />
        {f >= tCrack && f < tCrack + 10 && [0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0,-34 L0,-64" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={1 - (f - tCrack) / 10} transform={`translate(960,${985 - 264 * 1.5}) rotate(${i * 60 + 30}) translate(0,${-(f - tCrack) * 4})`} />)}
        <rect x={380} y={900} width={1160} height={400} rx={16} fill="#2A2238" {...OUT} strokeWidth={8} />
        <LaptopFront x={960} y={902} s={1.05} color="#3A3550" screen="#101A2E">
          {f < tJust ? [...Array(7)].map((_, i) => <rect key={i} x={-170} y={-236 + ((i * 34 + f * 2) % 238)} width={90 + rnd(i * 3 + Math.floor(f / 9)) * 230} height={12} rx={4} fill={C.green} opacity={0.7} />) : <g>
            <rect x={-176} y={-238} width={352} height={46} rx={8} fill="#1C2A48" /><Txt x={-164} y={-214} size={20} anchor="start" font={MONO} fill="#9CC8FF">{'To: dana@pixelbank'.slice(0, Math.floor(clamp((f - tJust) / 12) * 18))}</Txt>
            {[0, 1, 2].map((i) => <rect key={i} x={-176} y={-176 + i * 30} width={[300, 340, 220][i] * clamp((f - tJust - 6 - i * 3) / 8)} height={14} rx={5} fill="#3C4F7C" />)}
            <rect x={56} y={-74} width={120} height={46} rx={23} fill={f >= tMail - 1 ? C.green : C.blue} stroke={INK} strokeWidth={4} /><Txt x={116} y={-50} size={22} font={SANS} weight={900}>SEND</Txt>
          </g>}
        </LaptopFront>
        <Spot x={960} y={780} rx={260} ry={150} color="#fff" o={0.5 * clamp((f - tMail + 3) / 4) * (1 - fly)} blend="screen" />
      </Plane>
      <ToolCard kind="drill" from={-420} to={380} y={470} inAt={tDrill - 7} xAt={tDrill + 4} f={f} />
      <ToolCard kind="boom" from={2340} to={1540} y={470} inAt={tDyn - 7} xAt={tDyn + 4} f={f} />
      {/* the email: out of the laptop and straight at the camera */}
      {f >= tMail && <g transform={`translate(960,${lerp(760, 540, E.out(fly))}) rotate(${lerp(-18, 0, E.out(fly))}) scale(${lerp(0.25, 13, ek)})`}>
        <Spot x={0} y={0} rx={260} color="#fff" o={0.5} blend="screen" />
        <rect x={-150} y={-100} width={300} height={200} rx={16} fill="#fff" stroke={INK} strokeWidth={7 / lerp(1, 6, ek)} />
        <path d="M-150,-92 L0,22 L150,-92" fill="none" stroke={INK} strokeWidth={7 / lerp(1, 6, ek)} strokeLinejoin="round" opacity={1 - ek} />
        <circle cx={0} cy={36} r={30} fill={C.red} opacity={clamp(1 - ek * 5)} />
      </g>}
    </Scene>
  );
};
