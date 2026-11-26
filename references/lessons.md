# Lessons: mistakes already made with this pipeline

## Animation
- **Lips too fast.** A mouth that flaps 9 times a second looks wrong. The rig flaps about 4 times a second and
  holds each shape for two frames, like hand-drawn lip sync. Do not speed it up.
- **Strobing.** Anything that moves more than half its own spacing per frame flickers: a stop-and-go conveyor belt
  of boxes gave one-frame flashes. Use a steady speed, blur it, or slow it. render.mjs flash-checks every segment;
  real hits that remain should only be things meant to flash (a stamp, an impact, a shake).
- **A subject drawn too small.** If the slip, the drawer or the button is what the voice is talking about, it
  fills about a third of the frame. Wide shots are for showing where we are, for a second or two.
- **Fast camera moves need blur.** A whip pan or a quick tilt moves far more than half a window per frame: put the
  moving layers in `<Plane blur={...}>` with the blur tied to the speed, and it reads as motion, not flicker.
- **A character hidden by a prop.** A laptop seen from the front covered the whole thief. Check where heads are.
- **Empty first second.** The main picture of a shot must be there on its first frame; only extras wait for a word.

## Text
- SVG text drops leading spaces: indented code on screen needs `style={{ whiteSpace: 'pre' }}` on the `<text>`.
- A label placed over a headline (a result banner over the page title) reads as a mess: give each its own band.
- **Text off the frame or over a face** was the most common fault on the first contact sheets: badges past the
  edge, a stamp over a line of text, a label under a headline. Put every label in `Fit` with a width, keep HUD
  text out of the corners the camera cuts, and read every sheet at full size.
- A label that appears before its picture means the cue matched an earlier word. Use `cue(n, 'word', 1)` for the
  second occurrence, and run checkcues.py after every edit.

## Voice and timing
- Cut pauses before speeding up: `pace.sh` trims pauses over 0.3 s, then plays 3% faster. More than about 5%
  faster starts to sound processed.
- Whisper mishears names. align.py keeps the script's own spelling, so cues still work; note the part and ask the
  user to listen to it.
- A title card after the hook needs room: give the last hook part a 2 s breath.

## Sound
- The first mix is usually too hot. Music at -28 LUFS before ducking and effects well under the voice; measure
  with gap.py, then have the user listen on headphones.
- Library download links expire fast: save files at once.

## Story and channel
- Copying a winning title format gets one lucky hit at best. Dozens of channels copied one "explained" format in
  the same week and got under 100 views each. A new angle on a story beats a known format.
- Volume does not win: a channel with hundreds of near-identical videos averaged a few hundred views.
- News stories are worth the most in the first days. Be fast or be evergreen.
- Set "not made for kids" before the first upload. Cartoons get flagged as kids' content, which turns off
  comments and personalised ads.
- A term you left out of the script on purpose must also stay out of the tags and description.

## Tools
- zsh stops a command on a glob with no match (`rm out/x*`): use `rm -f` with a plain path.
- `CONC=4` renders can run out of memory on a 16 GB machine; keep 2.
- If the headless browser will not start, pass `BROWSER=/path/to/chrome` to render.mjs and stills.mjs.
