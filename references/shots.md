# How a shot is written

The stage is 1920x1080. A shot is one React function. `f` counts frames (30 a second) from the start of the shot.
Every action is placed on a spoken word: `at(cue(part, 'word'))` is the frame where the voice says it.

```tsx
export const Click: Shot = ({ start, end }) => {
  const { f, at } = useShot(start);
  const tMail = at(cue(3, 'email')), tClick = at(cue(3, 'clicks')), endF = at(end);

  // 1. the camera: where it looks (x, y) and how close (z), as keyframes
  const cam = { x: kf(f, [[0, 1000], [tClick, 1180, E.inOut]]), y: 540, z: kf(f, [[0, 1.04], [tClick + 4, 1.26, E.out]]) };

  // 2. the acting: whole poses on key frames; the rig blends between them
  const dana = kfPose(f, [
    [0, { ...SIT, blink: 0.5, headTilt: 9 }],                                    // tired
    [tMail + 10, { ...SIT, eyeX: 0.9, browY: 3 }, E.out],                        // notices the email
    [tClick + 10, { ...SIT, wide: 1.35, browY: 10, open: 0.6 }, E.back],         // what did I just do
  ]);

  // 3. the picture: planes from far to near, then labels on their words
  return (
    <Scene cam={cam}>
      <Office f={f} look={CAST.engC} pose={dana} night />
      <Plane depth={0.9}><Stamp x={1400} y={705} text="CLICKED" at={tClick + 6} frame={f} color={C.red} size={92} /></Plane>
      <Chip x={420} y={130} text="NO COFFEE YET" f={f} at={at(cue(3, 'dana'))} out={tClick} />
    </Scene>
  );
};
```

## The shot list (Video.tsx)
```tsx
export const LIST: [Shot, number][] = [
  [Bank, 0], [Vault, cue(1, 'one') - 0.15],     // a cut inside part 1, just before its word
  [Lair, ps(2) - 0.1],                           // a new part, a new shot
];
```
A shot runs until the next one starts. Cut about 0.1 to 0.3 s before the word that belongs to the new picture.

## Camera and depth
- `<Scene cam={{ x, y, z, r }}>`: x, y = the point the camera looks at (960, 540 = centre), z = zoom, r = roll.
- `<Plane depth={n}>`: 1 = the focal plane. Bigger = farther (moves less with the camera): sky 3, far buildings
  2.2, walls 1.6. Smaller than 1 = foreground (moves more): 0.9 for a card in front, 0.8 for a plant in the corner.
- Anything drawn inside `<Scene>` but outside a `<Plane>` is a HUD: it does not move with the camera. Use it for
  the clock, chapter tags and big numbers.
- Always move the camera a little: a slow push over the whole shot, a pan to the thing that is named.

## Acting
- Pose keys (all optional): `lean squash hipY headTilt headX headY turn eyeX eyeY blink wide browL browR browY
  smile open mouthW talk lhx lhy rhx rhy lBend rBend lfx lfy rfx rfy lKnee rKnee`.
- Hands (`lhx lhy rhx rhy`) and feet are targets relative to the figure; arms and legs follow by themselves.
  Resting hands are near (-78, -128) and (78, -128); above the head is about y -320.
- `turn` -1..1 turns the head and body; `eyeX`, `eyeY` -1..1 move the pupils; `wide` over 1 opens the eyes;
  `open` 0..1 opens the mouth; `smile` -1..1; `browY` raises both brows; `blink` 0..1 closes the lids (-1 = blink
  by itself); `talk: 1` flaps the mouth at a natural 4 times a second.
- `SIT` is the seated-at-a-desk pose, `typing(pose, f)` makes the hands tap, `walk(phase)` is a walk cycle.
- Reactions sell the story: a look before a move, a gasp on the bad news, a shrug, a slow blink. Use `E.back` on
  the key where something surprises the character.

## Timing rules that work
- The main thing of a shot is on screen from its first frame. Only the second and third things wait for a word.
- A number appears on the frame it is said, big, and stays at least 1.5 s.
- Labels pop in (`Chip`, `Big`, `Note` take `at` and `out`); give long shots something new about every 2 s.
- Things that fly or fall use `toss()` or `Fly` so they follow an arc and land.
- Nothing moves more than half its own spacing per frame (a fast belt of boxes, a spinning wheel): it strobes.
