# The kit: every component

All coordinates are on the 1920x1080 stage. `f` / `frame` = the frame inside the shot. `at` = the frame it appears,
`out` = the frame it leaves. Import from `./kit` (it re-exports the common helpers) or from `./toon/...`.

## Timing and motion (`toon/time.ts`, `toon/core.ts`)
| | |
|---|---|
| `cue(part, 'word', k?)` | seconds where that word is spoken (k = which occurrence, from 0) |
| `ps(n)`, `pe(n)`, `END` | part start, part end, end of the film |
| `useShot(start)` | `{ f, at(sec) }` inside a shot |
| `kf(f, [[frame, value, ease?], ...])` | a keyframed number |
| `kfPose(f, [[frame, pose, ease?], ...])` | a keyframed pose (keys carry over from earlier poses) |
| `ramp(f, a, b, ease?)`, `pop(f, at, d?)` | 0 to 1 between two frames; 0 to 1 with an overshoot |
| `E.inOut E.out E.out5 E.in E.lin E.back E.backBig E.antic E.elastic E.bounce E.step` | easings; the ease on a key shapes the move that arrives at it |
| `noise(t, seed)`, `rnd(seed)`, `wiggle(f, hz, amp)` | smooth noise, a fixed random number, a wobble |
| `C`, `INK`, `shade(hex, k)` | the palette, the outline colour, darker or lighter |

## Characters (`toon/Figure.tsx`)
`<Figure look pose x y s flip frame back hideLegs shadow boil holdL holdR />`: origin = the feet; a figure is about
420 px tall at s = 1. `hideLegs` for someone behind a desk, `back` for seen from behind, `holdL` / `holdR` = something
in a hand.
`CAST`: engA, engB, engC (staff), recruiter, ceo, thief, thief2, teller, guard, customer, analyst, agent. Add your
own looks: `{ skin, hair, hairColor, top, bottom, shoe, suit, tie, collar, glasses, beard, hoodie, badge, beanie, mask, stripes, headset, seed }`.
Hair: short, side, bun, long, curly, bob, bald, spiky. Render the `CastTest` composition to see everyone.

## Stage (`toon/stage.tsx`)
| | |
|---|---|
| `Scene bg cam vignette shake` | one shot's picture; `cam = { x, y, z, r }` |
| `Plane depth blur opacity` | a layer; depth over 1 = farther, under 1 = foreground |
| `Spot x y rx ry color o blend`, `Cone x y w0 w1 h color o rot`, `Shade x y rx ry o` | a light pool, a light beam, a soft shadow |
| `Room wall floor floorY` | a wall and a floor |
| `Txt x y size fill anchor font weight stroke sw rot ls` | one line of text |
| `Typed text start cps frame` | text that types itself |
| `Bubble x y w h text at frame out tail` | a speech bubble |
| `Pop at frame x y` | wraps anything so it pops in |
| `Wipe at frame color dir`, `WipeIn frame` | an ink panel that sweeps across a cut |
| `SANS HAND BRUSH MONO` | Nunito (labels), Patrick Hand (notes), Caveat Brush (scrawls), Space Mono (clocks, screens) |

## Props (`toon/props.tsx`)
`Desk LaptopBack NightWindow Calendar Shelf Mug Phone Plant Lamp` (an office), `Coin Bag VaultDoor KeyProp Tower`
(money and the bank), `Stamp x y text at frame color rot size`, `Slip` (a numbered request slip, mark yes or no),
`Stopwatch x y t label`, `Cursor x y click`, `toss(t, x0, y0, vx, vy, g)` (a thrown object's position),
`fmtMoney(v)`.

## Text that always fits, money, machines, sets (`kit.tsx`)
| | |
|---|---|
| `Fit x y w size` | text that shrinks to fit width w. Use it for every label. |
| `Chip x y text f at out size fill color rot` | a label in a pill |
| `Big x y text f at out size color w sub` | a huge outlined word or number, with a small line under it |
| `Note x y text f at size color rot` | a hand-lettered scrawl |
| `Chapter n title f` | a chapter tag, top left, at the start of an act |
| `Clock time f at x y date ampm` | a digital clock with a small date line |
| `ChainCoin x y r t spin rot ice`, `Pile x y n t r w`, `Ice x y w h k` | a coin (t: GOLD USD BTC ETH USDT USDC SOL XRP TRX OP), a heap, a block of ice (frozen funds) |
| `Fly f at n from to d gap t r arc spread` | n coins flying from A to B on arcs |
| `Till x y s open level label sub t lamp` | a cash drawer with coins (level 1 = full, 0 = empty) |
| `Machine f tip lamp label` | a box with lamps and a pen arm (an approval or signing system) |
| `Belt y d`, `Rack x y s f bad` | a conveyor belt (d = distance travelled), a server rack |
| `Robot x y s f eye mask arm broom flip label happy` | a boxy robot ("the program") |
| `Office f look pose night dusk month day tag alarm empty` | a desk scene with a seated character and a laptop |
| `SIT`, `typing(pose, f)` | the seated pose; tapping hands |
| `Screen title url f dark` | a browser or app window that fills the frame (children draw inside) |
| `LairBack f`, `LaptopFront x y s`, `Eyes x y s f` | a hideout wall, a laptop seen from the front, masked eyes |
| `Post x y name handle lines f at initials` | a social post card, for a real quoted statement |
| `Portrait x y look f sil label`, `KeyCard x y label` | a framed portrait or silhouette; an access card |
| `NightSky`, `Skyline y col seed lit`, `DayWindow` | night sky with moon, a row of buildings, a window by day |
| `EndScreen f left right a b` | the end screen: two video slots, subscribe spot, channel name and disclaimer from theme.json |

## Drawing something new
Draw it as SVG right in the shot file, in the same manner: a 6 to 8 px ink outline (`{...OUT}`), flat fills, one
darker shade on the side away from the light, rounded corners. Give moving parts a keyframe or a small sine wobble.
Keep reusable ones in kit.tsx.
