// The demo film, "The Coffee Machine Heist": seven shots that show how a tooncast shot is built.
// Every shot is one function. `f` is the frame inside the shot, and every action sits on a spoken word:
// at(cue(part, 'word')) is the frame where the voice says that word. Replace these with your own story.
import React from 'react';
import { kfPose } from './toon/core';
import { Plane, Room, Scene, Spot, Txt, Cone, BRUSH } from './toon/stage';
import { Bag, Cursor, Stamp, Tower, VaultDoor } from './toon/props';
import {
  Big, C, CAST, Chip, Clock, E, EndScreen, Figure, Fit, Fly, INK, LairBack, LaptopFront, NightSky, Note, OUT, Office, Pile, Robot, SIT, Shot,
  Skyline, Till, clamp, cue, kf, lerp, pop, ramp, typing, useShot,
} from './kit';

// ---------- 1. The bank at night: a slow push in, the clock ticks on "two" ----------
export const Bank: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const endF = at(end), tTwo = at(cue(1, 'two'));
  const cam = { x: kf(f, [[0, 880], [endF, 1010]]), y: kf(f, [[0, 610], [endF, 480]]), z: kf(f, [[0, 1], [endF, 1.24]]) };
  return (
    <Scene bg="#0E1126" cam={cam} vignette={0.55}>
      <Plane depth={3}><NightSky moon={[1560, 170]} /></Plane>
      <Plane depth={2.2}><Skyline y={760} col="#1B2148" seed={4} /></Plane>
      <Plane depth={1.5}><Skyline y={880} col="#141A3A" seed={9} lit /></Plane>
      <Plane>
        <rect x={-600} y={960} width={3200} height={500} fill="#0C0E1A" /><path d="M-600,960 L2600,960" stroke={INK} strokeWidth={8} />
        <Spot x={1010} y={300} rx={460} ry={220} color={C.gold} o={0.2} />
        <Tower x={1010} y={962} s={1.06} sign="PIXEL BANK" frame={f} lit={0.3} />
      </Plane>
      <Clock time="2:00" ampm="AM" date="TUESDAY NIGHT" f={f} at={tTwo} x={90} y={70} />
    </Scene>
  );
};

// ---------- 2. Inside: the guard yawns, the vault, then the money lands on "nine" ----------
export const Vault: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tVault = at(cue(1, 'steel')), tNine = at(cue(1, 'nine')), endF = at(end);
  const cam = { x: kf(f, [[0, 620], [tVault - 4, 660], [tVault + 12, 1060, E.inOut], [endF, 1120]]), y: kf(f, [[0, 600], [tVault + 12, 540, E.inOut]]), z: kf(f, [[0, 1.45], [tVault - 4, 1.5], [tVault + 12, 1.02, E.inOut], [endF, 1.08]]) };
  const guard = kfPose(f, [
    [0, { turn: 0.3, headTilt: 7, eyeY: 0.4, blink: 0.6, open: 0.05, smile: -0.1, lhx: -66, lhy: -140, rhx: 66, rhy: -140 }],
    [10, { open: 1, blink: 1, headTilt: 13, rhx: 36, rhy: -318, wide: 0.8 }, E.out],
    [30, { open: 0.9, blink: 1, headTilt: 12, rhx: 30, rhy: -322 }],
    [42, { open: 0.05, blink: 0.55, headTilt: 5, rhx: 66, rhy: -140 }],
    [tNine + 4, { blink: 0.55, turn: 0.3 }],
    [tNine + 12, { blink: 0, wide: 1.3, turn: 0.65, eyeX: 1, browY: 9, headTilt: -2, open: 0.4, lhx: -30, lhy: -220, rhx: 120, rhy: -230 }, E.back],
  ]);
  const land = clamp((f - tNine) / 26);
  return (
    <Scene bg="#161B36" cam={cam} vignette={0.6}>
      <Plane depth={1.6}>
        <Room wall="#273056" floor="#161B36" floorY={880} />
        <Spot x={1300} y={420} rx={700} ry={480} color="#9CB8FF" o={0.2} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-200 + i * 660} y={-300} width={36} height={1180} fill="#222A4C" />)}
      </Plane>
      <Plane>
        <VaultDoor x={1330} y={500} s={1.3} spin={f * 0.2} />
        <Cone x={1330} y={-60} w0={120} w1={900} h={940} color="#DDE6FF" o={0.1} />
        <Pile x={1330} y={884} n={land * 64} r={38} w={720} seed={3} />
        <Figure look={CAST.guard} pose={guard} x={560} y={985} s={1.25} frame={f} />
        {f < tVault && [0, 1, 2].map((i) => { const t = ((f + i * 12) % 36) / 36; return <Txt key={i} x={650 + t * 60} y={470 - t * 110} size={36 + t * 34} font={BRUSH} fill="#fff" opacity={Math.sin(t * Math.PI) * 0.9}>z</Txt>; })}
      </Plane>
      <Chip x={420} y={150} text="ONE SLEEPY GUARD" f={f} at={6} out={tVault + 6} size={46} />
      <Chip x={1330} y={150} text="ONE STEEL VAULT" f={f} at={tVault + 8} out={tNine - 10} size={46} />
      <Big x={960} y={150} text="$900 MILLION" f={f} at={tNine} size={150} w={1300} sub="in digital coins" />
    </Scene>
  );
};

// ---------- 3. The hideout: the thief at a laptop, three chips on three words ----------
export const Lair: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tOpen = at(cue(2, 'opens')), tDrill = at(cue(2, 'drill')), tEmp = at(cue(2, 'tired')), tLink = at(cue(2, 'bad')), endF = at(end);
  const cam = { x: kf(f, [[0, 1040], [endF, 930]]), y: 540, z: kf(f, [[0, 1.16], [tOpen + 10, 1.04, E.out], [endF, 1.1]]) };
  const lid = clamp((f - tOpen + 6) / 10);
  const thief = typing(kfPose(f, [
    [0, { turn: 0, eyeY: 0.5, smile: 0.4, lhx: -70, lhy: -150, rhx: 70, rhy: -150 }],
    [tOpen + 6, { smile: 0.9, eyeY: 0.6, lhx: -62, lhy: -168, rhx: 62, rhy: -168, lean: 4 }, E.out],
    [tDrill, { headTilt: -8, smile: 1, browL: -6, browR: 8 }, E.back],
    [tLink, { headTilt: 6, wide: 1.15 }, E.back],
  ]), f, f > tOpen + 6 ? 1 : 0);
  return (
    <Scene bg="#171425" cam={cam} vignette={0.65}>
      <Plane depth={1.7}><LairBack f={f} /></Plane>
      <Plane>
        <Figure look={CAST.thief} pose={thief} x={960} y={985} s={1.5} frame={f} hideLegs shadow={false} />
        <Spot x={960} y={560} rx={420} ry={330} color="#7CC4F5" o={0.3 * lid} blend="screen" />
        <rect x={380} y={900} width={1160} height={400} rx={16} fill="#2A2238" {...OUT} strokeWidth={8} />
        <g transform={`translate(960,902) scale(1,${lerp(0.08, 1, E.out(lid))})`}><LaptopFront x={0} y={0} s={1.05} color="#3A3550" screen="#101A2E" /></g>
      </Plane>
      {/* a drill, crossed out on its word */}
      {f >= tDrill - 2 && <g transform={`translate(360,590) scale(${pop(f, tDrill - 2, 10)}) rotate(-12)`}>
        <rect x={-120} y={-50} width={200} height={100} rx={22} fill="#F2B631" {...OUT} strokeWidth={8} /><rect x={-70} y={40} width={70} height={110} rx={16} fill="#C98A12" {...OUT} strokeWidth={8} />
        <path d="M80,-16 L190,-6 L190,6 L80,16 Z" fill="#C9CFDD" {...OUT} strokeWidth={6} />
        <path d="M-150,-130 L210,170 M210,-130 L-150,170" stroke={C.red} strokeWidth={26} strokeLinecap="round" opacity={clamp((f - tDrill - 4) / 5)} />
      </g>}
      <Chip x={1540} y={500} text="1 TIRED EMPLOYEE" f={f} at={tEmp} size={48} fill={C.gold} color={INK} rot={3} />
      <Chip x={1540} y={640} text="1 BAD LINK" f={f} at={tLink} size={56} fill={C.red} rot={-3} />
    </Scene>
  );
};

// ---------- 4. The office: an email slides in, the cursor travels, a stamp lands on "clicks" ----------
export const Click: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tMail = at(cue(3, 'email')), tCoffee = at(cue(3, 'dana')), tClick = at(cue(3, 'clicks')), endF = at(end);
  const cam = { x: kf(f, [[0, 1000], [tMail + 14, 1120, E.inOut], [tClick, 1180, E.inOut], [endF, 1200]]), y: kf(f, [[0, 540], [tClick, 500]]), z: kf(f, [[0, 1.04], [tClick - 6, 1.16, E.inOut], [tClick + 4, 1.26, E.out], [endF, 1.3]]) };
  const dana = kfPose(f, [
    [0, { ...SIT, blink: 0.5, smile: -0.1, headTilt: 9, eyeY: 0.5 }],
    [tMail + 10, { ...SIT, blink: 0.3, eyeX: 0.9, eyeY: -0.2, headTilt: 3, browY: 3 }, E.out],
    [tCoffee, { ...SIT, blink: 0.75, open: 0.8, headTilt: 12, rhx: 70, rhy: -300 }, E.out],
    [tCoffee + 22, { ...SIT, blink: 0.45, open: 0, headTilt: 6 }],
    [tClick, { ...SIT, blink: 0.4, rhx: 150, rhy: -200, eyeX: 1, eyeY: -0.1 }, E.out],
    [tClick + 10, { ...SIT, blink: 0, wide: 1.35, browY: 10, open: 0.6, headTilt: -4, lhx: -30, lhy: -230, rhx: 150, rhy: -230 }, E.back],
  ]);
  const mail = pop(f, tMail, 12), cx = kf(f, [[tMail + 16, 1700], [tClick - 3, 1458, E.inOut]]), cy = kf(f, [[tMail + 16, 760], [tClick - 3, 566, E.inOut]]);
  return (
    <Scene bg="#20263F" cam={cam} vignette={0.55}>
      <Office f={f} camX={cam.x} look={CAST.engC} pose={f < tClick ? typing(dana, f, f < tMail ? 0.5 : 0) : dana} night month="" tag={['WORK', 'LAPTOP']} alarm={clamp((f - tClick - 8) / 14)} />
      <Plane depth={0.9}>
        {mail > 0 && <g transform={`translate(1420,440) scale(${mail}) rotate(${(1 - mail) * 8 - 2})`}>
          <rect x={-300} y={-190} width={600} height={380} rx={26} fill="#FBF7EE" {...OUT} strokeWidth={8} />
          <rect x={-300} y={-190} width={600} height={76} rx={26} fill={C.red} {...OUT} strokeWidth={8} /><Fit x={0} y={-150} w={540} size={40} fill="#fff" ls={3}>URGENT</Fit>
          <Fit x={0} y={-64} w={540} size={44} fill={INK}>Coffee machine</Fit><Fit x={0} y={-12} w={540} size={44} fill={INK}>needs an update</Fit>
          <rect x={-170} y={52} width={340} height={96} rx={48} fill={f >= tClick ? C.blueDark : C.blue} {...OUT} strokeWidth={8} /><Fit x={0} y={102} w={290} size={42} fill="#fff">UPDATE NOW</Fit>
        </g>}
        {f >= tMail + 16 && <Cursor x={cx} y={cy} s={1.5} click={clamp((f - tClick) / 12)} />}
        <Stamp x={1400} y={705} text="CLICKED" at={tClick + 6} frame={f} color={C.red} size={92} rot={-9} />
      </Plane>
      <Chip x={420} y={130} text="NO COFFEE YET" f={f} at={tCoffee} out={tClick} size={46} />
    </Scene>
  );
};

// ---------- 5. The drawer empties: coins fly to the robot, the timer runs, the alarm wakes up late ----------
export const Escape: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tFour = at(cue(4, 'four')), tEmpty = at(cue(4, 'empty')), tAlarm = at(cue(4, 'alarm')), endF = at(end);
  const drain = clamp((f - 4) / Math.max(1, tEmpty - 4)), ring = clamp((f - tAlarm) / 8);
  const cam = { x: kf(f, [[0, 900], [tEmpty, 1000, E.inOut], [endF, 1020]]), y: 540, z: kf(f, [[0, 1.02], [tEmpty, 1.1, E.inOut]]) };
  const secs = Math.round(lerp(0, 240, E.out(clamp(f / Math.max(1, tEmpty)))));
  return (
    <Scene bg="#10142A" cam={cam} vignette={0.6} shake={ring * 5}>
      <Plane depth={1.7}>
        <rect x={-600} y={-500} width={3300} height={2200} fill="#161C3A" />{[...Array(12)].map((_, i) => <rect key={i} x={-500 + i * 260} y={-500} width={8} height={2200} fill="#1C2448" />)}
        <Spot x={700} y={420} rx={760} ry={500} color="#5368B8" o={0.3} />
        {ring > 0 && <rect x={-600} y={-500} width={3300} height={2200} fill={C.red} opacity={0.22 * (0.5 + 0.5 * Math.sin(f * 0.8))} />}
      </Plane>
      <Plane>
        <rect x={-600} y={900} width={3300} height={600} fill="#0C0E1A" /><path d="M-600,900 L2700,900" stroke={INK} strokeWidth={8} />
        <Till x={640} y={420} s={1.15} open={1} level={1 - drain} label="PIXEL BANK" sub="main drawer" f={f} lamp={ring > 0 ? C.red : undefined} />
        <Fly f={f} at={6} n={Math.max(1, Math.round((tEmpty - 6) / 2))} from={[640, 720]} to={[1470, 760]} d={20} gap={2} r={26} arc={300} spread={300} seed={5} />
        <Bag x={1500} y={900} s={1.1 + drain * 0.35} squash={1 - 0.04 * Math.abs(Math.sin(f * 0.6)) * (1 - ring)} />
        <Robot x={1770} y={900} s={1.25} f={f} mask eye={C.red} arm={-20 + Math.sin(f * 0.5) * 14} happy={1} flip />
        {/* the alarm bell: asleep until its word */}
        <g transform={`translate(330,230) rotate(${ring > 0 ? Math.sin(f * 2.2) * 9 : 0})`}>
          <path d="M-70,40 Q-70,-80 0,-80 Q70,-80 70,40 L90,70 L-90,70 Z" fill={C.gold} {...OUT} strokeWidth={8} /><circle cx={0} cy={86} r={18} fill={C.goldDark} {...OUT} />
          {ring <= 0 && [0, 1].map((i) => { const t = ((f + i * 16) % 34) / 34; return <Txt key={i} x={80 + t * 60} y={-70 - t * 90} size={36 + t * 30} font={BRUSH} fill="#fff" opacity={Math.sin(t * Math.PI)}>z</Txt>; })}
        </g>
      </Plane>
      <Clock time={`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`} ampm="MIN" date="SINCE THE CLICK" f={f} at={tFour} x={1390} y={60} />
      <Big x={860} y={230} text="EMPTY" f={f} at={tEmpty} size={170} color={C.red} w={700} />
      <Note x={370} y={400} text="finally awake" f={f} at={tAlarm + 6} size={64} color={C.amber} rot={-4} />
    </Scene>
  );
};

// ---------- 6. The honest card: this one is invented, the method is not ----------
export const Moral: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tTrick = at(cue(4, 'trick')), endF = at(end);
  const peek = kf(f, [[0, 1500], [10, 1180, E.back], [endF, 1170]]);
  return (
    <Scene bg="#10121E" cam={{ z: kf(f, [[0, 1], [endF, 1.06]]) }} vignette={0.7}>
      <Plane depth={1.6}><rect x={-600} y={-500} width={3300} height={2200} fill="#141830" />{[...Array(9)].map((_, i) => <rect key={i} x={-300 + i * 300} y={-500} width={60} height={2200} fill="#19204A" />)}<Spot x={960} y={480} rx={1000} ry={640} color="#5368B8" o={0.38} /></Plane>
      <Plane>
        <Figure look={CAST.thief} pose={{ turn: -0.5, eyeX: -0.9, smile: 1, headTilt: -8, lhx: -120, lhy: -250 + Math.sin(f * 0.3) * 14, rhx: 60, rhy: -140 }} x={1640} y={peek} s={1.5} frame={f} hideLegs shadow={false} />
        <Big x={860} y={400} text="THIS STORY IS MADE UP." f={f} at={2} size={110} color="#fff" w={1400} />
        <Big x={860} y={610} text="THE TRICK IS REAL." f={f} at={tTrick} size={150} color={C.gold} w={1400} />
      </Plane>
    </Scene>
  );
};

// ---------- 7. End screen: channel name, tagline and disclaimer come from theme.json ----------
export const End: Shot = ({ start }) => {
  const { f } = useShot(start);
  return <Scene bg="#10121E" vignette={0.6}><EndScreen f={f} a={CAST.thief} b={CAST.engC} /></Scene>;
};
