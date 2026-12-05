# Leo's House

A painterly, procedural 3D world from the *Leo & Teo* series: Leo's courtyard house in South Indian hill country, the garden and well, the banyan meadow, the old mill workshop and the cabin. Everything is generated in code and runs in one self-contained HTML file (WebGL2, no game engine, no downloads).

**Play it:** https://yeshwanthkumardomala.github.io/leos-house/

Works on laptops (keyboard and mouse) and on phones and tablets (touch controls). The phone gyroscope works on this https link, not on files opened from Downloads.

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
| Stats / benchmark | H / B | — |

Everything else (Build, Places, Map, Quality, Reset, Today's list, Hide controls) is in **☰ Menu**.

## What's inside

- Courtyard house with a whiteboard, kitchen, garden beds, well and watering can loop.
- Banyan meadow with root swings and a bench, a walk-in mill workshop and a cabin.
- Build mode, garden growing, tinkering (glue, hinges, springs, rope, ziplines, pulleys), a bicycle to assemble and ride, inventions notebook.
- Making and science corners: kolam, clay, easel painting, music bottles and drums, paper boats and planes, rainbow, sundial, weather station, blanket fort.
- Filmmaking: cinematic look, keyframed camera moves, Director mode on phones, MP4 render with music and subtitles, storyboard and album.
- Leo in third person, with poses for riding, swinging, sitting and carrying.

## Folders

- `index.html` — the current build (this is what GitHub Pages serves).
- `versions/` — every earlier version (`v1.0.html` … `v13.4.html`), with notes in `versions/CHANGELOG.md`.
- `source/` — the readable source: `src/*.js` (numbered so they load in order), `template.html`, `vendor/` (cannon-es physics, mp4-muxer), and `build.mjs`.

## Building

```
cd source
node build.mjs          # writes source/dist/index.html
cp dist/index.html ../index.html
```

Node 18 or newer, no npm install needed.
