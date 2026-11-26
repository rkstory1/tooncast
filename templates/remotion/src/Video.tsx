// The film: every shot in order. A shot runs from its start to the next shot's start.
// Starts come from the voice: ps(n) = where part n starts, cue(n, 'word') = where that word is spoken.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, getRemotionEnvironment, staticFile } from 'remotion';
import TL from './timeline.json';
import { END, Shot, cue, pe, ps } from './kit';
import { Bank, Vault, Lair, Click, Escape, Moral, End } from './shots';

const F = (s: number) => Math.round(s * 30);
export const LIST: [Shot, number][] = [
  [Bank, 0], [Vault, cue(1, 'one') - 0.15],
  [Lair, ps(2) - 0.1],
  [Click, ps(3) - 0.1],
  [Escape, ps(4) - 0.1], [Moral, cue(4, 'this') - 0.2],
  [End, pe(4) + 0.5],
];
export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: '#0C0C12' }}>
    {LIST.map(([S, a], i) => { const b = i + 1 < LIST.length ? LIST[i + 1][1] : END; return <Sequence key={i} from={F(a)} durationInFrames={Math.max(1, F(b) - F(a))}><S start={a} end={b} /></Sequence>; })}
    {/* the voice plays only in the Studio preview (copy voice/NN.mp3 to public/voice). Renders are muted: finish.sh adds the mix. */}
    {getRemotionEnvironment().isStudio && !(TL as any).estimated && (TL as any).parts.map((p: any) => <Sequence key={p.n} from={F(p.start)}><Audio src={staticFile(`voice/${String(p.n).padStart(2, '0')}.mp3`)} /></Sequence>)}
  </AbsoluteFill>
);
