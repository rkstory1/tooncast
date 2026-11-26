// The demo film, parts 3 to 5: the inbox, Dana, the click, two passwords, every door, the empty vault, the truth
// card and the code reveal.
import React from 'react';
import { kfPose } from './toon/core';
import { Plane, Room, Scene, Spot, Txt, BRUSH, MONO, SANS } from './toon/stage';
import { Bag, Cursor, KeyProp, Mug, Stopwatch } from './toon/props';
import { Big, C, CAST, Chip, E, Eyes, Figure, Fit, Fly, INK, Note, OUT, Office, Pile, SIT, Screen, Shot, clamp, cue, kf, lerp, pop, ramp, rnd, useShot } from './kit';
import { Roll } from './shots1';

// ---------- 7. The inbox: rows slide in, the new mail drops on top, its subject types on "free" ----------
const ROWS: [string, string, string, string][] = [
  ['HR', 'Quarterly timesheets', 'Please submit by Friday', '#7C6CF0'], ['IT', 'Password policy', 'Never share your password with anyone', '#2BB3A3'],
  ['MB', 'Budget v7 final FINAL', 'See attached, ignore v6', '#E07A3F'], ['FA', 'Fire drill', 'Thursday, ten o clock', '#E5484D'], ['KL', 'Lunch', 'Tacos again', '#3B82F6'],
];
export const Inbox: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tNew = at(cue(3, 'subject')) + 3, tFree = at(cue(3, 'free')), endF = at(end);
  const cam = { x: kf(f, [[0, 960], [tNew + 8, 1040, E.inOut], [endF, 1130, E.inOut]]), y: kf(f, [[0, 560], [tNew + 8, 430, E.inOut], [endF, 360, E.inOut]]), z: kf(f, [[0, 1], [tNew + 8, 1.22, E.inOut], [endF, 1.62, E.inOut]]) };
  const push = E.back(clamp((f - tNew) / 10)) * 150, sub = 'FREE COFFEE FOR A YEAR', typed = Math.floor(clamp((f - tFree) / 26) * sub.length);
  return (
    <Scene bg="#12162A" cam={cam} vignette={0.5}>
      <Plane>
        <Screen title="Pixel Bank Mail" f={f}>
          <rect x={64} y={153} width={380} height={880} fill="#DDE3F2" /><path d="M444,153 L444,1030" stroke={INK} strokeWidth={5} />
          {['Inbox', 'Starred', 'Sent', 'Spam'].map((t, i) => <g key={t} transform={`translate(100,${230 + i * 92})`}>
            {i === 0 && <rect x={-16} y={-36} width={330} height={72} rx={36} fill="#fff" stroke={INK} strokeWidth={5} />}
            <circle cx={24} cy={0} r={16} fill={[C.blue, C.gold, C.green, C.red][i]} stroke={INK} strokeWidth={4} /><Txt x={60} y={2} size={34} anchor="start" font={SANS} weight={i === 0 ? 900 : 600} fill={INK}>{t}</Txt>
            {i === 0 && <g transform="translate(270,0)"><circle r={22} fill={C.red} stroke={INK} strokeWidth={4} transform={`scale(${1 + 0.25 * pop(f, tNew + 6, 8) * (1 - clamp((f - tNew - 14) / 6))})`} /><Txt x={0} y={2} size={26} font={SANS} weight={900}>{f >= tNew + 6 ? '1' : '0'}</Txt></g>}
          </g>)}
          {ROWS.map(([ini, who, what, col], i) => { const k = E.out(clamp((f - 2 - i * 3) / 9)); return (
            <g key={i} transform={`translate(${470 + (1 - k) * 500},${200 + i * 150 + push})`} opacity={k}>
              <rect x={0} y={0} width={1360} height={128} rx={18} fill="#fff" stroke="#C3CADB" strokeWidth={4} />
              <circle cx={66} cy={64} r={36} fill={col} stroke={INK} strokeWidth={5} /><Txt x={66} y={66} size={28} font={SANS} weight={900}>{ini}</Txt>
              <Txt x={130} y={46} size={34} anchor="start" font={SANS} weight={800} fill={INK}>{who}</Txt><Txt x={130} y={92} size={28} anchor="start" font={SANS} weight={600} fill="#6B7390">{what}</Txt>
            </g>); })}
          {/* the new one */}
          {f >= tNew && <g transform={`translate(470,${lerp(40, 200, E.back(clamp((f - tNew) / 10)))})`} opacity={clamp((f - tNew) / 4)}>
            <rect x={0} y={0} width={1360} height={128} rx={18} fill="#FFF4DC" stroke={INK} strokeWidth={6} /><rect x={0} y={0} width={18} height={128} rx={8} fill={C.gold} />
            <circle cx={66} cy={64} r={36} fill="#8A5A3C" stroke={INK} strokeWidth={5} /><path d="M52,58 h26 v14 q0,10 -13,10 q-13,0 -13,-10 Z M78,62 q10,0 10,7 q0,7 -10,7" fill="#fff" stroke="#fff" strokeWidth={2} />
            <Txt x={130} y={44} size={30} anchor="start" font={SANS} weight={800} fill="#6B7390">Coffee Rewards Team</Txt>
            <Txt x={130} y={92} size={42} anchor="start" font={SANS} weight={900} fill={INK}>{sub.slice(0, typed)}{typed < sub.length && f >= tFree && Math.floor(f / 4) % 2 ? '|' : ''}</Txt>
            <g transform="translate(1210,64)"><rect x={-70} y={-26} width={140} height={52} rx={26} fill={C.red} stroke={INK} strokeWidth={5} /><Txt x={0} y={2} size={26} font={SANS} weight={900}>NEW</Txt></g>
            <circle cx={1326} cy={30} r={11} fill={C.blue} opacity={0.5 + 0.5 * Math.sin(f * 0.4)} />
          </g>}
        </Screen>
        <Cursor x={kf(f, [[0, 1500], [tFree + 10, 1180, E.inOut]])} y={kf(f, [[0, 880], [tFree + 10, 330, E.inOut]])} s={1.3} />
      </Plane>
      {f < 7 && <rect x={0} y={0} width={1920} height={1080} fill="#fff" opacity={1 - f / 7} />}
    </Scene>
  );
};

// ---------- 8. Dana from accounting: nineteen hours awake, empty cups, a head that drops ----------
export const Dana: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tAwake = at(cue(3, 'awake')), tNin = at(cue(3, 'nineteen')), tHours = at(cue(3, 'hours')), endF = at(end);
  const cam = { x: kf(f, [[0, 1040], [endF, 900, E.inOut]]), y: kf(f, [[0, 520], [endF, 560]]), z: kf(f, [[0, 1.02], [endF, 1.26, E.inOut]]) };
  const dana = kfPose(f, [
    [0, { ...SIT, blink: 0.55, smile: -0.15, headTilt: 8, eyeY: 0.5, lhx: 40, lhy: -180, rhx: 120, rhy: -186 }],
    [tAwake - 4, { ...SIT, blink: 0.7, open: 0.9, headTilt: 14, rhx: 60, rhy: -310, lhx: 40, lhy: -180 }, E.out],
    [tAwake + 14, { ...SIT, blink: 0.8, open: 0.1, headTilt: 10, rhx: 120, rhy: -186, lhx: 40, lhy: -180 }],
    [tNin + 6, { ...SIT, blink: 1, headTilt: 20, headY: 16, lean: 12, lhx: 40, lhy: -180, rhx: 120, rhy: -186 }, E.in],
    [tHours + 4, { ...SIT, blink: 1, headTilt: 22, headY: 20, lean: 13 }],
    [tHours + 10, { ...SIT, blink: 0.2, wide: 1.25, headTilt: 0, headY: 0, lean: 2, browY: 8, eyeX: 0.9 }, E.back],
    [endF, { ...SIT, blink: 0.45, eyeX: 1, headTilt: 4 }],
  ]);
  const hrs = clamp((f - tAwake) / Math.max(1, tNin - tAwake + 6));
  return (
    <Scene bg="#20263F" cam={cam} vignette={0.6}>
      <Office f={f} camX={cam.x} look={CAST.engC} pose={dana} night month="" tag={['WORK', 'LAPTOP']}
        back={<g transform="translate(900,250)"><circle r={96} fill="#FBF7EE" stroke={INK} strokeWidth={9} />{[...Array(12)].map((_, i) => <path key={i} d="M0,-84 L0,-70" stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}<path d="M0,0 L0,-62" stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * 14})`} /><path d="M0,0 L0,-42" stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${f * 1.2 + 60})`} /><circle r={9} fill={C.red} /></g>}>
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${520 + i * 78},772) rotate(${[-4, 3, 88][i]} 0 -30)`}><Mug x={0} y={0} frame={0} color={['#E9EDF5', '#F2B631', '#C9CFDD'][i]} /></g>)}
        <g transform="translate(1010,760)"><path d="M-170,0 L-150,-64 L150,-64 L170,0 Z" fill="#11131C" {...OUT} strokeWidth={7} /><Fit x={0} y={-30} w={270} size={30} fill={C.gold} ls={2}>DANA · ACCOUNTING</Fit></g>
      </Office>
      <g transform={`translate(1500,150) scale(${pop(f, tAwake - 4, 10)})`}>
        <rect x={-300} y={-90} width={600} height={210} rx={28} fill="#0B0D15" stroke={INK} strokeWidth={8} />
        <Fit x={0} y={-48} w={520} size={32} fill={C.fog} ls={5}>AWAKE FOR</Fit>
        <Roll x={-70} y={40} to={19} k={hrs} size={120} fill={hrs >= 1 ? C.red : C.amber} w={260} /><Fit x={150} y={52} w={220} size={56} fill="#fff">HOURS</Fit>
      </g>
    </Scene>
  );
};

// ---------- 9. She clicks: one huge button, one cursor, one very bad idea ----------
export const Click: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tClick = at(cue(3, 'clicks')), endF = at(end), press = clamp((f - tClick) / 5), after = clamp((f - tClick - 3) / 12);
  const cx = kf(f, [[0, 1560], [tClick - 1, 1130, E.out]]), cy = kf(f, [[0, 900], [tClick - 1, 590, E.out]]);
  return (
    <Scene bg="#EEF1F8" cam={{ x: 960, y: 540, z: kf(f, [[0, 1.08], [tClick, 1.22, E.in], [tClick + 5, 1.14, E.out], [endF, 1.2]]) }} vignette={0.45} shake={after > 0 ? 9 * (1 - after) : 0}>
      <Plane depth={1.5}><rect x={-600} y={-500} width={3300} height={2200} fill="#EEF1F8" />{[0, 1, 2, 3].map((i) => <rect key={i} x={260} y={90 + i * 62} width={[900, 1300, 1100, 700][i]} height={30} rx={15} fill="#D5DBEA" />)}<Fit x={960} y={330} w={1500} size={70} fill={INK}>Your free coffee is one click away</Fit></Plane>
      <Plane>
        <g transform={`translate(960,600) scale(${1 - 0.07 * Math.sin(press * Math.PI)})`}>
          <rect x={-520} y={-116} width={1040} height={254} rx={127} fill={C.blueDark} {...OUT} strokeWidth={12} />
          <rect x={-520} y={-130 + 14 * Math.sin(press * Math.PI)} width={1040} height={240} rx={120} fill={f >= tClick ? '#2F6FE0' : C.blue} {...OUT} strokeWidth={12} />
          <Fit x={0} y={-6 + 14 * Math.sin(press * Math.PI)} w={900} size={100} fill="#fff">CLAIM MY COFFEE</Fit>
        </g>
        {f >= tClick && [0, 1, 2].map((i) => { const t = clamp((f - tClick - i * 3) / 14); return t > 0 && t < 1 ? <circle key={i} cx={1130} cy={590} r={30 + t * 420} fill="none" stroke={C.gold} strokeWidth={16 * (1 - t)} opacity={1 - t} /> : null; })}
        <Cursor x={cx} y={cy} s={3.4} click={press} />
      </Plane>
      {after > 0 && <rect x={0} y={0} width={1920} height={1080} fill={C.red} opacity={0.55 * E.out(after)} />}
      {after > 0.25 && <Big x={960} y={900} text="ACCESS GRANTED" f={f} at={tClick + 6} size={130} color="#fff" w={1500} />}
    </Scene>
  );
};

// ---------- 10. One password, two passwords: dots fill, checks land, keys pop ----------
const Login: React.FC<{ x: number; label: string; t: number; f: number }> = ({ x, label, t, f }) => {
  const n = Math.floor(clamp((f - t) / 9) * 10), ok = pop(f, t + 10, 10);
  return (
    <g transform={`translate(${x},560)`}>
      <rect x={-340} y={-200} width={680} height={400} rx={30} fill="#161B30" stroke={ok > 0.5 ? C.green : INK} strokeWidth={ok > 0.5 ? 10 : 8} />
      <Fit x={0} y={-130} w={600} size={38} fill={C.fog} ls={4}>{label}</Fit>
      <rect x={-290} y={-70} width={580} height={120} rx={20} fill="#0B0D15" stroke={INK} strokeWidth={6} />
      {[...Array(n)].map((_, i) => <circle key={i} cx={-240 + i * 53} cy={-10} r={17} fill={C.green} />)}
      {n < 10 && f >= t - 8 && Math.floor(f / 5) % 2 === 0 && <rect x={-250 + n * 53} y={-44} width={6} height={68} fill={C.green} />}
      <g transform={`translate(0,116) scale(${ok})`}><rect x={-150} y={-38} width={300} height={76} rx={38} fill={C.green} stroke={INK} strokeWidth={6} /><Fit x={0} y={2} w={260} size={38} fill={INK}>ACCEPTED</Fit></g>
      {ok > 0 && <g transform={`translate(${330 + ok * 20},${-230 - ok * 20}) rotate(${35 + Math.sin(f * 0.3) * 6}) scale(${0.55 * ok})`}><KeyProp x={0} y={0} /></g>}
    </g>
  );
};
export const Passwords: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tOne = at(cue(4, 'one')), tTwo = at(cue(4, 'two')), endF = at(end), got = (f >= tOne + 14 ? 1 : 0) + (f >= tTwo + 14 ? 1 : 0);
  return (
    <Scene bg="#0B0E1A" cam={{ x: kf(f, [[0, 640], [tTwo - 6, 700], [tTwo + 8, 1260, E.inOut], [endF, 1300]]), y: 560, z: kf(f, [[0, 1.4], [tTwo - 6, 1.34], [tTwo + 8, 1.34, E.inOut], [endF, 1.3]]) }} vignette={0.6}>
      <Plane depth={1.5}><rect x={-600} y={-500} width={3300} height={2200} fill="#0B0E1A" />{[...Array(26)].map((_, i) => <Txt key={i} x={-200 + (i % 13) * 190} y={((i * 137 + f * (3 + (i % 4))) % 1300) - 100} size={26} font={MONO} fill={C.green} opacity={0.14}>{'01'[i % 2] + '10'[(i * 3) % 2] + '1'}</Txt>)}</Plane>
      <Plane>
        <Login x={560} label="ADMIN PASSWORD" t={tOne} f={f} />
        <Login x={1360} label="VAULT PASSWORD" t={tTwo} f={f} />
      </Plane>
      <g transform="translate(960,120)"><rect x={-250} y={-50} width={500} height={100} rx={50} fill="#161B30" stroke={INK} strokeWidth={7} /><Fit x={0} y={2} w={440} size={44} font={MONO} weight={700} fill={got === 2 ? C.green : C.amber}>{`STOLEN  ${got} / 2`}</Fit></g>
      <Eyes x={960} y={990} s={1.7} f={f} />
    </Scene>
  );
};

// ---------- 11. Every door in the building swings open: a cutaway, a wave of doors, the camera rides it up ----------
export const Doors: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tEvery = at(cue(4, 'every')), tOpen = at(cue(4, 'open')), endF = at(end), span = Math.max(8, tOpen - tEvery + 6);
  const cam = { x: 960, y: kf(f, [[0, 860], [tEvery, 840], [tOpen + 8, 420, E.inOut], [endF, 380]]), z: kf(f, [[0, 1.5], [tEvery, 1.46], [tOpen + 8, 1.0, E.inOut]]) };
  return (
    <Scene bg="#0B0E22" cam={cam} vignette={0.6}>
      <Plane depth={2.6}><rect x={-600} y={-700} width={3300} height={2400} fill="#10142E" /><circle cx={1640} cy={-60} r={70} fill="#FFF2C4" opacity={0.9} /></Plane>
      <Plane>
        <rect x={300} y={-10} width={1320} height={1010} rx={14} fill="#2A3360" stroke={INK} strokeWidth={12} />
        <rect x={260} y={-70} width={1400} height={74} rx={12} fill="#141826" stroke={INK} strokeWidth={10} /><Fit x={960} y={-32} w={900} size={46} fill={C.gold} ls={8}>PIXEL BANK</Fit>
        {[0, 1, 2, 3, 4].map((r) => { const y = 800 - r * 196; return (
          <g key={r}>
            <rect x={320} y={y} width={1280} height={180} fill={r % 2 ? '#35427A' : '#303C72'} /><rect x={320} y={y + 164} width={1280} height={16} fill="#1C2448" />
            {[0, 1, 2, 3, 4, 5].map((c) => {
              const d = (c + r * 1.4) / (5 + 4 * 1.4), o = E.out(clamp((f - tEvery - d * span) / 7)), x = 392 + c * 208;
              return (
                <g key={c} transform={`translate(${x},${y + 30})`}>
                  <rect x={0} y={0} width={96} height={134} fill="#0A0C16" stroke={INK} strokeWidth={6} />
                  <rect x={4} y={4} width={88} height={126} fill={C.amber} opacity={0.85 * o} />
                  {o > 0.02 && <path d={`M96,134 L${96 + 70 * o},${134 + 40 * o} L${260 * o},${134 + 40 * o} L0,134 Z`} fill={C.amber} opacity={0.18 * o} />}
                  <path d={`M0,0 L${96 * (1 - o * 0.82)},${-10 * o} L${96 * (1 - o * 0.82)},${134 + 10 * o} L0,134 Z`} fill="#8C96B4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                  <circle cx={96 * (1 - o * 0.82) - 14} cy={70} r={6} fill={INK} />
                  <circle cx={48} cy={-14} r={8} fill={o > 0.5 ? C.red : '#1C2448'} stroke={INK} strokeWidth={3} />
                </g>);
            })}
          </g>); })}
        <Spot x={960} y={500} rx={900} ry={600} color={C.red} o={0.16 * clamp((f - tOpen) / 10) * (0.6 + 0.4 * Math.sin(f * 0.7))} blend="screen" />
      </Plane>
      {f >= tOpen + 2 && <rect x={0} y={900} width={1920} height={180} fill="#0B0E22" opacity={0.82 * clamp((f - tOpen - 2) / 6)} />}
      <Big x={960} y={990} text="EVERY DOOR. OPEN." f={f} at={tOpen + 2} size={110} color="#fff" w={1500} />
    </Scene>
  );
};

// ---------- 12. Four minutes later: the stopwatch spins, the coins pour out, and the vault is empty on its word ----------
export const Empty: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tFour = at(cue(4, 'four')), tVault = at(cue(4, 'vault')), tEmpty = at(cue(4, 'empty')), endF = at(end);
  const drain = clamp(f / Math.max(1, tEmpty - 2)), gone = clamp((f - tEmpty) / 10);
  const run = (f / 10) % 1, leave = E.in(clamp((f - tEmpty - 4) / 16));
  return (
    <Scene bg="#10142A" cam={{ x: kf(f, [[0, 1040], [tEmpty, 900, E.inOut], [endF, 880]]), y: 540, z: kf(f, [[0, 1.04], [tEmpty, 1.12, E.inOut]]) }} vignette={0.65} shake={gone > 0 && gone < 1 ? 5 * (1 - gone) : 0}>
      <Plane depth={1.6}><Room wall="#232B52" floor="#12162C" floorY={900} />{[...Array(7)].map((_, i) => <rect key={i} x={-300 + i * 420} y={-300} width={44} height={1200} fill="#1D2548" />)}{gone > 0 && <rect x={-600} y={-500} width={3300} height={2200} fill={C.red} opacity={0.2 * (0.5 + 0.5 * Math.sin(f * 0.8))} />}</Plane>
      <Plane>
        <circle cx={620} cy={540} r={352} fill="#3D4874" stroke={INK} strokeWidth={12} />
        <defs><clipPath id="vin2"><circle cx={620} cy={540} r={306} /></clipPath></defs>
        <circle cx={620} cy={540} r={306} fill="#0A0C16" stroke={INK} strokeWidth={10} />
        <g clipPath="url(#vin2)"><Spot x={620} y={720} rx={420} ry={300} color={C.gold} o={0.5 * (1 - drain)} /><Pile x={620} y={860} n={150 * (1 - drain)} r={32} w={520} seed={4} />
          {gone > 0 && <g transform={`translate(${620 + Math.sin(f * 0.9) * 30 * (1 - gone)},818)`}><ellipse rx={44} ry={12 + 30 * Math.abs(Math.cos(f * 0.7)) * (1 - gone)} fill={C.gold} stroke={INK} strokeWidth={6} /></g>}
        </g>
        <Fly f={f} at={0} n={Math.round((tEmpty - 2) / 1.5)} from={[640, 760]} to={[1420 + leave * 900, 640]} d={18} gap={1.5} r={28} arc={260} spread={260} seed={7} />
        <g transform={`translate(${leave * 900},0)`}>
          <g transform="translate(1420,470) rotate(8)"><Bag x={0} y={170} s={0.9 + drain * 0.5} /></g>
          <Figure look={CAST.thief} pose={{ turn: 0.7, smile: 1, eyeX: 0.8, lean: 10 + leave * 8, lfx: -18 + Math.cos(run * 6.28) * 50 * (0.3 + leave), rfx: 18 - Math.cos(run * 6.28) * 50 * (0.3 + leave), lfy: -Math.max(0, Math.sin(run * 6.28)) * 26, rfy: -Math.max(0, -Math.sin(run * 6.28)) * 26, lhx: -110, lhy: -250, rhx: -60, rhy: -260 }} x={1560} y={985} s={1.2} frame={f} />
        </g>
      </Plane>
      <g transform={`translate(1130,190) scale(${pop(f, tFour, 10)})`}><Stopwatch x={0} y={0} s={0.95} t={clamp((f - tFour) / Math.max(1, tVault - tFour + 4))} /><Fit x={0} y={176} w={380} size={56} fill="#fff" stroke={INK} sw={12}>4 MINUTES</Fit></g>
      <Big x={620} y={200} text="EMPTY" f={f} at={tEmpty} size={200} color={C.red} w={900} />
    </Scene>
  );
};

// ---------- 13. The truth, then the reveal: the cartoon shrinks into a window next to the code that draws it ----------
const CODE = [
  ['<Scene', ' cam={cam}>'], ['  <Office', ' night />'], ['  <Figure', ' look={CAST.thief} />'], ['  <Stamp', ' text="CLICKED"'],
  ['    at=', '{cue(3, "clicks")} />'], ['  <Fly', ' n={120} to={bag} />'], ['</Scene>', ''],
];
export const Truth: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tTrick = at(cue(5, 'trick')), tAnd = at(cue(5, 'and')), tCode = at(cue(5, 'code')), tToon = at(cue(5, 'toon')), endF = at(end);
  const k = E.inOut(clamp((f - tAnd) / 16)), wave = Math.sin(f * 0.28);
  // the card as a picture, so it can sit full screen and then inside the preview window
  const card = (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#141830" />{[...Array(7)].map((_, i) => <rect key={i} x={i * 300} y={0} width={60} height={1080} fill="#19204A" />)}
      <Spot x={960} y={480} rx={1000} ry={640} color="#5368B8" o={0.38} />
      <Figure look={CAST.thief} pose={{ turn: -0.5, eyeX: -0.9, smile: 1, headTilt: -8, lhx: -120, lhy: -250 + wave * 14, rhx: 60, rhy: -140 }} x={1640} y={kf(f, [[0, 1500], [10, 1180, E.back]])} s={1.5} frame={f} hideLegs shadow={false} />
      <Big x={860} y={400} text="THE STORY IS MADE UP." f={f} at={2} size={110} color="#fff" w={1400} />
      <Big x={860} y={610} text="THE TRICK IS REAL." f={f} at={tTrick} size={150} color={C.gold} w={1400} />
    </g>);
  const px = lerp(0, 1090, k), py = lerp(0, 300, k), ps = lerp(1, 0.39, k);
  return (
    <Scene bg="#0B0E1A" vignette={0.5}>
      {k > 0 && <g opacity={k}>
        <rect x={0} y={0} width={1920} height={1080} fill="#0E1224" />
        <rect x={50} y={60} width={1820} height={790} rx={26} fill="#161B30" stroke={INK} strokeWidth={8} />
        <path d="M50,140 L1870,140" stroke={INK} strokeWidth={6} />{[0, 1, 2].map((i) => <circle key={i} cx={100 + i * 40} cy={100} r={13} fill={[C.red, C.gold, C.green][i]} stroke={INK} strokeWidth={4} />)}
        <Txt x={260} y={102} size={30} anchor="start" font={MONO} fill={C.fog}>shots.tsx</Txt>
        {CODE.map(([a, b], i) => { const n = Math.floor(clamp((f - tAnd - 10 - i * 5) / 12) * (a.length + b.length)); return (
          <g key={i}><Txt x={96} y={226 + i * 84} size={28} anchor="start" font={MONO} fill="#4A5270">{String(i + 1)}</Txt>
            <text x={150} y={226 + i * 84} fontFamily={MONO} fontSize={37} dominantBaseline="middle" style={{ whiteSpace: 'pre' }}><tspan fill={C.sky} fontWeight={700}>{a.slice(0, n)}</tspan><tspan fill="#E8ECF8">{b.slice(0, Math.max(0, n - a.length))}</tspan></text></g>); })}
        {f >= tAnd + 10 && Math.floor(f / 8) % 2 === 0 && <rect x={338} y={710} width={18} height={40} fill={C.sky} />}
      </g>}
      <g transform={`translate(${px},${py}) scale(${ps})`}>
        <defs><clipPath id="pv"><rect x={0} y={0} width={1920} height={1080} rx={k * 40} /></clipPath></defs>
        <g clipPath="url(#pv)">{card}</g>
        {k > 0 && <rect x={0} y={0} width={1920} height={1080} rx={k * 40} fill="none" stroke={INK} strokeWidth={18} opacity={k} />}
      </g>
      {k > 0.9 && <Chip x={1464} y={250} text="DRAWN IN CODE" f={f} at={tCode} size={40} fill={C.green} color={INK} />}
      {/* the name, with the cast underneath */}
      {f >= tToon - 2 && <g>
        <rect x={0} y={850} width={1920} height={230} fill="#0B0E1A" opacity={0.92 * clamp((f - tToon + 2) / 6)} />
        {['engA', 'recruiter', 'guard', 'engC', 'ceo', 'analyst'].map((n, i) => <g key={n} transform={`translate(0,${(1 - pop(f, tToon + 4 + i * 3, 10)) * 300})`}><Figure look={CAST[n]} pose={{ smile: 1, rhx: 90, rhy: -250 + Math.sin(f * 0.3 + i) * 18, lhx: -70, lhy: -140, turn: i < 3 ? 0.3 : -0.3 }} x={130 + i * 110 + (i > 2 ? 1150 : 0)} y={1190} s={0.8} frame={f + i * 7} hideLegs shadow={false} /></g>)}
        <g transform={`translate(960,950) scale(${pop(f, tToon, 12)})`}>
          <Fit x={0} y={0} w={900} size={150} fill={C.gold} stroke={INK} sw={22}>tooncast</Fit>
          <Fit x={0} y={86} w={900} size={34} font={MONO} fill="#fff" weight={700}>github.com/rkstory1/tooncast</Fit>
        </g>
      </g>}
    </Scene>
  );
};
