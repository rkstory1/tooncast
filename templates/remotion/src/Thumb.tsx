// Thumbnails: three concepts in the film's own look, 1920x1080, rendered by `node thumbs.mjs`.
// Rules: one character or prop, two or three huge words, one number. Nothing over a face. Judge them at phone size.
import React from 'react';
import { Plane, Scene, Spot } from './toon/stage';
import { Bag } from './toon/props';
import { C, CAST, Figure, Fit, INK, Pile, Till } from './kit';

const Back: React.FC<{ glow: string }> = ({ glow }) => <Plane><rect x={-200} y={-200} width={2400} height={1500} fill="#141830" />{[...Array(8)].map((_, i) => <rect key={i} x={-100 + i * 300} y={-200} width={60} height={1500} fill="#19204A" />)}<Spot x={960} y={480} rx={1100} ry={700} color={glow} o={0.42} /></Plane>;
/** a rubber stamp with a dark backing, so it reads on any picture */
const StampBig: React.FC<{ x: number; y: number; text: string; color: string; size: number; rot: number; w: number }> = ({ x, y, text, color, size, rot, w }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.6} rx={18} fill="#0B0D15" opacity={0.55} />
    <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.6} rx={18} fill="none" stroke={color} strokeWidth={14} /><rect x={-w / 2 + 16} y={-size * 0.8 + 16} width={w - 32} height={size * 1.6 - 32} rx={8} fill="none" stroke={color} strokeWidth={5} />
    <Fit x={0} y={6} w={w - 70} size={size} fill={color} ls={4}>{text}</Fit>
  </g>
);

export const Thumb: React.FC<{ concept: 'a' | 'b' | 'c' }> = ({ concept }) => (
  <Scene bg="#10121E" vignette={0.7}>
    {concept === 'a' && <>
      <Back glow="#5368B8" />
      <Plane>
        <g transform="translate(250,300) rotate(-14)"><Bag x={0} y={420} s={1.5} /></g>
        <Figure look={CAST.thief} pose={{ turn: 0.6, smile: 1, wide: 1.2, eyeX: 0.9, lhx: -80, lhy: -220, rhx: 120, rhy: -160, lean: 6 }} x={470} y={1320} s={2.3} frame={8} hideLegs shadow={false} boil={false} />
        <StampBig x={1330} y={300} text="ONE CLICK" color={C.red} size={150} rot={-6} w={1000} />
        <Fit x={1330} y={680} w={1080} size={230} fill={C.gold} stroke={INK} sw={30}>$900 MILLION</Fit>
      </Plane>
    </>}
    {concept === 'b' && <>
      <Back glow="#E5484D" />
      <Plane>
        <rect x={-200} y={930} width={2400} height={300} fill="#0C0E1A" stroke={INK} strokeWidth={10} />
        <Till x={620} y={430} s={1.3} open={1} level={0} label="PIXEL BANK" f={0} lamp={C.red} />
        <Fit x={1400} y={330} w={900} size={250} fill="#fff" stroke={INK} sw={32}>4 MINUTES</Fit>
        <Fit x={1400} y={600} w={900} size={150} fill={C.red} stroke={INK} sw={24}>EMPTY</Fit>
      </Plane>
    </>}
    {concept === 'c' && <>
      <Back glow="#3DBE6C" />
      <Plane>
        <Figure look={CAST.engC} pose={{ turn: -0.3, wide: 1.4, browY: 10, open: 0.8, lhx: -70, lhy: -330, rhx: 70, rhy: -330, squash: 1.04 }} x={1500} y={1330} s={2.3} frame={8} hideLegs shadow={false} boil={false} />
        <Pile x={1500} y={300} n={0} />
        <Fit x={640} y={330} w={1100} size={220} fill="#fff" stroke={INK} sw={30}>SHE CLICKED</Fit>
        <StampBig x={640} y={660} text="CLAIM MY COFFEE" color={C.green} size={130} rot={-5} w={900} />
      </Plane>
    </>}
  </Scene>
);
