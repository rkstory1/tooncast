// The film: every shot in order. A shot runs from its start to the next shot's start.
// Starts come from the voice: ps(n) = where part n starts, cue(n, 'word') = where that word is spoken.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, getRemotionEnvironment, staticFile } from 'remotion';
import TL from './timeline.json';
import { END, Shot, cue, ps } from './kit';
import { Night, Floors, Guard, Vault, Whip, Thief } from './shots1';
import { Inbox, Dana, Click, Passwords, Doors, Empty, Truth } from './shots2';

const F = (s: number) => Math.round(s * 30);
export const LIST: [Shot, number][] = [
  [Night, 0], [Floors, cue(1, 'forty') - 0.12], [Guard, cue(1, 'one') - 0.12], [Vault, cue(1, 'and') - 0.1],
  [Whip, ps(2) - 0.15], [Thief, cue(2, 'thief') - 0.3],
  [Inbox, ps(3) - 0.08], [Dana, cue(3, 'dana') - 0.15], [Click, cue(3, 'she') - 0.3],
  [Passwords, ps(4) - 0.12], [Doors, cue(4, 'then') - 0.1], [Empty, cue(4, 'four') - 0.15],
  [Truth, ps(5) - 0.15],
];
export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: '#0C0C12' }}>
    {LIST.map(([S, a], i) => { const b = i + 1 < LIST.length ? LIST[i + 1][1] : END; return <Sequence key={i} from={F(a)} durationInFrames={Math.max(1, F(b) - F(a))}><S start={a} end={b} /></Sequence>; })}
    {/* the voice plays only in the Studio preview (copy voice/NN.mp3 to public/voice). Renders are muted: finish.sh adds the mix. */}
    {getRemotionEnvironment().isStudio && !(TL as any).estimated && (TL as any).parts.map((p: any) => <Sequence key={p.n} from={F(p.start)}><Audio src={staticFile(`voice/${String(p.n).padStart(2, '0')}.mp3`)} /></Sequence>)}
  </AbsoluteFill>
);
