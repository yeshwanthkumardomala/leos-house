# Leo's House

A painterly, procedural 3D world from the *Leo & Teo* series: Leo's courtyard house in South Indian hill country, the garden and well, the banyan meadow, the old mill workshop and the cabin. Everything is generated in code and runs in one self-contained HTML file (WebGL2, no game engine, no downloads).

**Play it:** https://yeshwanthkumardomala.github.io/leos-house/

Works on laptops (keyboard and mouse) and on phones and tablets (touch controls). The phone gyroscope works on this https link, not on files opened from Downloads.

**Install it as an app:** open the link, then ☰ Menu → 📲 Install app (Chrome/Edge/Android), or in Safari on iPhone tap Share → Add to Home Screen. It opens full screen and works offline.

## Controls

| | Laptop | Phone / tablet |
|---|---|---|
| Move | WASD, Shift to run | Left stick (push past the top for 🔒 auto-run) |
| Look | Drag the mouse | Swipe the right side, or 📱 gyro |
| Jump / crouch | Space / C | ⤒ / ⤓ |
| Use, pick up, open | Click | **Use** button (the label above it shows what will happen) |
| Pour | Hold R and move the mouse | Hold **Use** while carrying |
| Throw | T | ↗ |
| First / third person | Tab | 👁 |
| Fly camera | V | Menu → Fly |
| Cinematic / Director | N | 🎬 |
| Invention notebook | J | Menu → 📓 |
| Auto director | I (then 1–6 pick a shot, 0 back to auto cuts) | Menu → 🎬 Auto director |
| Leo emotes | Shift+1…6 (wave, laugh, think, point, cheer, sit) | 😊 |
| Stats / benchmark | H / B | — |

Everything else (🎨 Look: Arcane / Painted / Natural, Arcane strength, 🎞 Episodes, season, 30 fps cap, Build, Places, Map, Quality, Reset, Today's list, Hide controls) is in **☰ Menu**.

### Link options (for filming)

Add these to the address, e.g. `…/leos-house/?director=1&hud=0&time=17.4`

| Option | What it does |
|---|---|
| `director=1` | start the auto director |
| `cam=1…6` | start on one shot: drone, tracking, low hero, wide, over the shoulder, close-up |
| `hud=0` | hide all buttons for a clean screen |
| `time=17.4` | time of day (0–24) |
| `dayspeed=6` | let time run: game hours per real minute (12 = a full day in 2 minutes) |
| `style=arcane` / `painted` / `natural` | look |
| `weather=clear` / `haze` / `fog` / `rain` / `storm` | weather |
| `season=monsoon` / `harvest` / `winter` | season |
| `autostart=1` | skip the Step inside button |

## What's inside

- Courtyard house with a whiteboard, kitchen, garden beds, well and watering can loop.
- Banyan meadow with root swings and a bench, a walk-in mill workshop and a cabin.
- Build mode, garden growing, tinkering (glue, hinges, springs, rope, ziplines, pulleys), a bicycle to assemble and ride, inventions notebook.
- Making and science corners: kolam, clay, easel painting, music bottles and drums, paper boats and planes, rainbow, sundial, weather station, blanket fort.
- Filmmaking: cinematic look, keyframed camera moves, Director mode on phones, MP4 render with music and subtitles, storyboard and album.
- Leo in third person, with poses for riding, swinging, sitting and carrying, and six emotes.
- Arcane-style look: a time-of-day colour script (teal and violet shadows, warm gold and orange light, coloured rim light), painted surfaces and a matching grade.
- Auto director that cuts between drone, tracking, low, wide, over-the-shoulder and close-up shots; ready-made episodes; title and end cards in renders.
- A soundscape that follows the day: dawn birds, midday cicadas, crickets and frogs after dusk, a far temple bell, the mill wheel.
- Quality is measured on your device the first time you step in (Lite / Balanced / Beautiful), with a 30 fps battery cap and recovery from graphics resets.

## Folders

- `index.html` — the current build (this is what GitHub Pages serves).
- `manifest.webmanifest`, `sw.js`, `icons/` — the installable app (PWA) and offline cache.
- `versions/` — every earlier version (`v1.0.html` … `v14.0.html`), with notes in `versions/CHANGELOG.md`.
- `source/` — the readable source: `src/*.js` (numbered so they load in order), `template.html`, `vendor/` (cannon-es physics, mp4-muxer), and `build.mjs`.

## Building

```
cd source
node build.mjs          # writes source/dist/index.html
cp dist/index.html ../index.html
```

Node 18 or newer, no npm install needed.
