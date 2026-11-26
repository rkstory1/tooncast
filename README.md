# tooncast

A Claude Code skill that makes full cartoon story videos for YouTube: true stories of heists, hacks, scams and
business, told with characters that act, sets with depth and a moving camera, and every action timed to a fast
news-style voice. From an idea to a finished 4K video, thumbnails and upload copy.

![Twelve frames from the demo film, The Coffee Machine Heist](docs/demo.jpg)

No image generator is needed. Every character, set and prop is vector art drawn and animated in code (Remotion),
so it is sharp at 4K, easy to change, and different in every video.

Claude guides you through every step and waits for your OK:

1. **Setup**: installs Node, ffmpeg, Python packages and Remotion (once).
2. **Pitch**: researches the story on YouTube and gives you 3 titles, a thumbnail direction and the hook.
3. **Script**: fact-checked, written for a voice over; you review it.
4. **Voice**: ElevenLabs, or any audio you record or generate, set to a fast news pace.
5. **Edit**: one shot per beat, written as code, with every action on a spoken word.
6. **Sound**: your music per act and your sound effects on the same words, mixed to -14 LUFS.
7. **Render**: 4K master, 1080p and a phone copy, flash-checked.
8. **Package**: captions, 3 thumbnails, title, description, chapters and tags.

## Install
Ask Claude Code:
```
Install the tooncast skill from https://github.com/rkstory1/tooncast into ~/.claude/skills/tooncast, then run its setup.
```
or by hand:
```
git clone https://github.com/rkstory1/tooncast.git ~/.claude/skills/tooncast
bash ~/.claude/skills/tooncast/scripts/setup.sh install
bash ~/.claude/skills/tooncast/scripts/setup.sh demo      # the demo film as stills: The Coffee Machine Heist (13 shots)
```
Then tell Claude: "Make a tooncast video about <your story>."

## What is in the kit
- A character rig with a 12-person cast: heads that turn, eyes, brows, blinks, mouths that talk, arms and legs
  that follow the hands and feet you place.
- A stage with layered planes, a camera that moves through them, light pools and beams.
- Sets and props: an office, a hideout, a night city, a bank tower, a vault, a cash drawer, a signing machine,
  a conveyor belt, a robot, coins that fly and pile up, stamps, clocks, speech bubbles, social post cards.
- Text that always fits the frame, an end screen, and three thumbnail layouts.
- Word timing: `cue(3, 'clicks')` gives the moment the voice says a word, so the stamp lands on it.

## Needs
macOS or Linux (Windows through WSL). Node 20+, ffmpeg, Python 3.9 to 3.12 (setup installs what is missing).
For the voice: an ElevenLabs account, or your own recording. Bring your own music and sound effects; none ship
with the skill.

## Licence
MIT. The demo story is made up. Make your own stories, scenes and characters for your videos.
