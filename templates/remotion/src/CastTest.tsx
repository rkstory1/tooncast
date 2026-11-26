import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from './toon/core';
import { CAST, Figure, walk } from './toon/Figure';
import { Plane, Room, Scene, Spot, Txt } from './toon/stage';

export const CastTest: React.FC = () => {
  const f = useCurrentFrame();
  const names = Object.keys(CAST);
  const poses: Record<string, any> = {
    engA: { lhx: -40, lhy: -230, rhx: 96, rhy: -160, smile: 0.8, browY: 4 },
    engB: { rhx: 60, rhy: -330, open: 0.7, wide: 1.25, browY: 8, turn: 0.5 },
    engC: { lhx: -30, lhy: -190, rhx: 30, rhy: -190, smile: -0.5, browL: 14, browR: 14 },
    recruiter: { rhx: 120, rhy: -300, smile: 1, talk: 1, headTilt: 6, turn: -0.3 },
    ceo: { lhx: -100, lhy: -180, rhx: 100, rhy: -180, smile: 0.9, turn: 0.3, browL: -8, browR: 10 },
    thief: { lhx: -20, lhy: -200, rhx: 40, rhy: -180, smile: 0.9, turn: 0.6, eyeX: 1 },
    thief2: { ...walk((f / 24) % 1), turn: 0.7, smile: 0.4 },
    teller: { rhx: 90, rhy: -250, smile: 0.6 },
    guard: { lean: -3, smile: -0.2, browL: 8, browR: 8 },
    customer: { rhx: 20, rhy: -300, lhx: -20, lhy: -300, open: 1, wide: 1.4, browY: 10, squash: 1.06 },
    analyst: { rhx: 50, rhy: -250, turn: -0.5, smile: 0.2 },
    agent: { lhx: -30, lhy: -170, rhx: 30, rhy: -170, smile: -0.1 },
  };
  return (
    <Scene bg={C.night}>
      <Plane>
        <Room wall={C.wall} floor={C.slate} floorY={540} />
        <Spot x={960} y={300} rx={900} ry={400} o={0.12} />
        <rect x={-340} y={540} width={2600} height={540} fill={C.navy} />
        {names.slice(0, 6).map((n, i) => <g key={n}><Figure look={CAST[n]} pose={poses[n]} x={190 + i * 308} y={500} s={0.95} frame={f} /><Txt x={190 + i * 308} y={70} size={34}>{n}</Txt></g>)}
        {names.slice(6).map((n, i) => <g key={n}><Figure look={CAST[n]} pose={poses[n]} x={190 + i * 308} y={1040} s={0.95} frame={f} back={n === 'agent'} /><Txt x={190 + i * 308} y={610} size={34}>{n}</Txt></g>)}
      </Plane>
    </Scene>
  );
};
