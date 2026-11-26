# Channel profile

`$TOONCAST_HOME/channel.json` (default ~/tooncast-videos/channel.json). Every `setup.sh new` copies it into the new
video (remotion/src/theme.json and project.json). Example:
```json
{
  "channel": "Pocket Capers",
  "tagline": "True stories, animated.",
  "disclaimer": "For educational purposes only. Not financial advice.",
  "voice": { "provider": "elevenlabs", "voice_id": "<from the ElevenLabs Voice Library>", "model": "eleven_v3" },
  "wpm": 185,
  "niche": "true heists, hacks and scams", "audience": "25 to 40, US first", "language": "en"
}
```
- `channel`, `tagline`, `disclaimer` show on the end screen (`EndScreen` in kit.tsx reads theme.json).
- `wpm` is the pace the estimated timeline uses: 185 for the fast news style, about 165 for a calm one.
- Never put API keys in this file.

## Making the look your own
The palette is `C` in `templates/remotion/src/toon/core.ts` (night blue world, gold for money, red for loss, green
for yes). Change those values in a video's copy to re-colour everything at once. Give the channel its own cast by
editing `CAST` in `toon/Figure.tsx`: skin, hair, clothes, glasses, badges. Check with the `CastTest` composition.
A mascot (a recurring character or object on the profile picture, thumbnails and end screen) makes a channel
recognisable: draw it once in kit.tsx and reuse it.
