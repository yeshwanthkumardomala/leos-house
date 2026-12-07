# Leo's House

A painterly, procedural 3D world from the *Leo & Teo* series. Play as Leo, with Teo, his young golden retriever, at your side, in Leo's courtyard house in South Indian hill country, the garden and well, the banyan meadow, the old mill workshop and the cabin. Everything is generated in code and runs in one self-contained HTML file (WebGL2, no game engine, no downloads).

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
| Throw | Hold T (an arc shows where it will land) | ↗ |
| Catch | Click or F when something flies at you (slow ones are caught for you) | 🫴 Catch label on Use |
| Drag heavy things | Click a chair, crate or chest, walk, click again to let go | Use |
| First / third person | Tab | 👁 |
| Fly camera | V | Menu → Fly |
| Cinematic / Director | N | 🎬 |
| Invention notebook | J | Menu → 📓 |
| Auto director | I (then 1–6 pick a shot, 0 back to auto cuts) | Menu → 🎬 Auto director |
| Leo emotes | Shift+1…6 (wave, laugh, think, point, cheer, sit) | 😊 |
| Teo | Q call · Shift+Q stay / follow · click Teo to pet him (or give him the bone or a treat you're holding) · throw a ball and he fetches it | 🐕 (Call, Stay, Pet / treat) |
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
- Leo from the design sheet (12, black curly hair with a few brown streaks, loose olive tee, khaki shorts, rubber sandals) in third person, with poses for riding, swinging, sitting and carrying, and six emotes.
- **Teo**, Leo's young golden retriever (cream chest, red collar with a gold paw charm): follows Leo's path through doors and up the stairs, sits and lies down when Leo stops, sniffs around, fetches thrown balls, chews his bone, does tricks for treats (sit, paw, roll over), splashes in the stream and shakes off, sleeps in his bed (or at the foot of Leo's bed) at night, and reacts to Leo's emotes. He also gets zoomies after a play-bow, chases his tail, scratches, rolls in the grass, eats and drinks from his bowls, buries his bone in the garden and digs it up later, catches balls mid-air, hides by Leo when it storms, barks at the temple bell, leaves muddy paw prints indoors after the rain, and learns eight tricks for treats (sit, paw, roll over, lie down, spin, high-five, play dead, speak). The auto director films them together.
- **Creatures of the hill**: sparrows and mynas hop and peck in the courtyard and garden and fly up to the roof when you come close; crows caw on the ridge and the well; pigeons coo on the eaves; green parakeets flit between the trees; a kingfisher dives into the stream; hens and a rooster (who crows at dawn) peck by the cow shed; a cow, her calf and two goats graze the pasture and lie down at dusk; palm squirrels race up and down the banyan; butterflies of many colours rest on flowers; bees buzz in the garden; moths circle the lamps at night with geckos waiting on the walls; bats at dusk; an owl hoots in the banyan; frogs at the stream in the monsoon; snails after rain; an ant trail by the kitchen. Teo chases the birds, hens and squirrels. Menu → 🐾 Creatures: off / few / lots.
- Arcane-style look: a time-of-day colour script (teal and violet shadows, warm gold and orange light, coloured rim light), painted surfaces and a matching grade.
- Auto director that cuts between drone, tracking, low, wide, over-the-shoulder and close-up shots; ready-made episodes; title and end cards in renders.
- A soundscape that follows the day: dawn birds, midday cicadas, crickets and frogs after dusk, a far temple bell, the mill wheel.
- Real-world feel: smooth speed-up and slow-down, tap/hold jumps with a grace window, landing dip, footsteps by surface (wood, stone, grass, mud, water), wading in the stream, gentle head bob.
- Objects behave by material (wood, metal, rubber, cloth, paper, fruit, glass, ceramic, clay, stone): their own grip, bounce and sound; fast throws don't pass through walls; Leo nudges light things and slides furniture he leans on.
- Catching, cracking and breaking: glass, plates, cups, clay pots and coconuts crack or shatter into pieces (Reset brings them back; switch off in Menu).
- Holding like the real world: buckets, cans and lanterns are carried by the handle and swing, heavy things slow Leo, furniture can be dragged, a see-through ghost shows where a carried thing will land, and the bike leans into turns.
- Quality is measured on your device the first time you step in (Lite / Balanced / Beautiful), with a 30 fps battery cap and recovery from graphics resets.

## Folders

- `index.html` — the current build (this is what GitHub Pages serves).
- `manifest.webmanifest`, `sw.js`, `icons/` — the installable app (PWA) and offline cache.
- `versions/` — every earlier version (`v1.0.html` … `v17.3.html`), with notes in `versions/CHANGELOG.md`.
- `source/` — the readable source: `src/*.js` (numbered so they load in order), `template.html`, `vendor/` (cannon-es physics, mp4-muxer), and `build.mjs`.

## Building

```
cd source
node build.mjs          # writes source/dist/index.html
cp dist/index.html ../index.html
```

Node 18 or newer, no npm install needed.
