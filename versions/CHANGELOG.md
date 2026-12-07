# Leo's House — all versions

Every version is a single self-contained `index.html`. Open it in Chrome or Edge on a computer (WebGL2). Nothing to install; it works offline.
Each version includes everything from the versions before it.

---

## v1.0 — Leo's Room
The starting point: one painterly room.
- A single room built entirely from code: no images and no 3D models
- Oil-paint look: brush filter, canvas grain and warm window light
- Time of day with the sun moving, lamps, weather (clear, rain, storm with lightning) and wind
- Real physics: things can be picked up, dropped and thrown, and they collide
- A cloth blanket, rug and throw that drape and move
- Camera views, saving stills, recording live video, frame shapes (16:9, 9:16 and more)
- Undo, and the room layout is remembered

## v2.0 — Sound and a cleaner engine
- Sound made in the browser: rain, wind, room tone and object hits
- Lighting moved into its own module, which made the light settings easier to tune

## v3.0 — The whole house
- The room becomes Leo's full two-storey house, with walls, doors, windows, stairs and a roof
- The rooms are laid out: bedrooms, living room, dining room, kitchen, pantry, study, guest room, bathrooms, sitting nook, gallery, forest balcony and attic
- House furniture and props
- Walk mode: first-person walking with stairs, jumping and crouching
- Fly mode, with a toggle between walking and flying

## v4.0 — Furnished rooms and upstairs
- Every room filled with its own furniture and objects
- The upstairs furnished
- A **Places** menu to jump to any room
- **Cutaway views** (hide the upper floor or roof), and **Ghost** mode to pass through walls in Fly

## v5.0 — Outside, cooking and cinematography
- **Outdoor grounds:**
  - a garden, orchard, well with a bucket and crank, cow shed, clothesline and fences
  - gates and paths
- **Things that work:**
  - books open with turning pages, and lids come off
  - lamps switch on and off, and the tap runs
  - curtains and shutters open
  - doors swing both ways
- **Cooking:** light the stove, then cook rice, curry and chai
- **Physics weight:** heavy things need more effort to move, and pages flip in the wind
- **Cinematography:**
  - lens in mm, depth of field, handheld shake, follow a target
  - framing guides, colour grades, letterbox
  - camera paths with keyframes, quick moves (dolly, orbit, crane, push-in, reveal, fly-through), and a shot list
- **Render video:** a smooth frame-by-frame MP4 export, plus live recording and stills
- Speed options for walking and flying; Fly mode passes through objects

## v6.0 — Reset, phones and soft mats
- A **↺ Reset** button in the top bar (room, selected object, house, outside or everything), with a confirm step
- A phone and tablet layout: a joystick, ▲ ▼ buttons, a bottom sheet and safe areas
- Floor mats are now real cloth that bends and slides
- More things can be moved
- A **Physics** panel: gravity, friction, bounce, weight, hand strength, cloth stiffness, slow motion, presets and pause

## v7.0 — Leo's world: the mountain
- **The house sits on top of a rounded Western Ghats hill.**
- **Land and water:**
  - curved rice and vegetable terraces down the slope
  - a pond about 200 m downhill, with lotus leaves
  - a waterfall and a stream down the valley, with a water mill whose wheel turns
- **Places to visit:**
  - a stone marker, a lookout and walking trails
  - a twisted tree with a swing you can ride
  - guava trees and a grazing paddock
- **More cooking:** dosa, idli, chutney, a coconut scraper, milk that boils over, filter coffee, washing up and eating
- **Life:**
  - birds, butterflies, fish that jump and fireflies at night
  - monsoon puddles, drips from the roof and the pond rising
- **Seasons:** monsoon, harvest and winter
- **Extras:** sounds that change by place, a **Map**, drone flights and saved **Scenes**

## v8.0 — Graphics upgrade (inspired by Abyssal Garden)
- **Flicker fixes:**
  - anti-aliasing
  - more precise depth
  - stable sun shadows
  - lamps fade instead of popping
  - small things stay visible further away
  - static canvas grain
- **Light:** a wider, softer glow, light shafts outdoors too, painted light bands, violet shadows, rim light, and ink outlines (with sliders)
- **Sky and air:** a blue sky with the sun's disc and drifting clouds, fog in low ground, valley mist, and distant ridges fading into blue
- **Forest and grass:**
  - grass that sways and bends where you walk, wildflowers, and rice on the terraces
  - a forest you can walk into, with trunks, ferns, shade and flecks of sunlight
  - the forest seen from the air as separate tree crowns
  - pollen in the sunlight
- **Water:** looks deeper towards the middle, with sunlight ripples in the shallows, foam at the banks, flow streaks, spray at the waterfall, and rings where things splash
- **Speed tools:** auto resolution, **H** for stats (including GPU time), and **B** for a 24-second benchmark flight

## v9.0 — Quality and detail
- **Surface detail:** ground, stone, laterite, brick, plaster, bark and leaf crowns get real bumps and colour variation
  - moss on the tops of stone outdoors
  - damp at the base of the outside walls
  - rain streaks down the walls
  - moss on the roof
- **Light:** soft shadowing in corners and creases, and shine per material (tiles, polished floor, leaves, wet surfaces in the rain)
- **Trees:** crowns are clusters of rounded leaf balls covered in fluttering leaves, with roots spreading at the base
- **Rocks:** boulders and rock outcrops on steep slopes, stream banks and around the waterfall
- **Water's edge:** reed beds with cattails around the pond and stream, and wet stones at the waterline
- **Ground:** pebbles along paths, clover, fallen leaves and mushrooms on the forest floor
- **Life:** dragonflies over the pond and stream
- **Clean ↔ Painted slider:** a sharp, clean picture by default, with the oil-paint look one slide away

## v10.0 — Fast, easy and cinematic
- **Much faster on laptop graphics:**
  - hidden layers of grass, leaves and walls are no longer shaded
  - plants are only drawn where you're looking
  - fewer leaves and lighter effects on Balanced
  - the oil-paint pass is skipped when the look is clean
  - auto resolution reacts faster
- **Quality picked automatically** from your graphics chip on first open
- **One quality button in the top bar: ⚡ Fast / ◐ Balanced / ✦ Beautiful.** It switches instantly with no reload.
- A **lag helper** offers a faster level in one tap if it keeps running slowly
- A **welcome card** with the basic controls on first visit
- **🎬 Cinematic button** (or **N**):
  - the 2.39 : 1 film frame, film colour, auto-focus background blur, motion blur and a steady camera
  - one-tap moves: Dolly in, Orbit, Crane up, Push-in, Reveal, Drone
  - ● Record, 🎞 Render video and 📸 Still

## v11.0 — Realistic holding, paper and the whiteboard
- **Things are held as if gripped by real hands** (no hands are drawn):
  - They stay at the angle you picked them up: cups upright, books flat.
  - Each is held from its centre at a natural distance, and big things are carried lower.
  - Heavy things lag and sway as you walk; too-heavy things can only be dragged.
  - Held things still bump into walls and tables instead of passing through.
- **R + drag** (or the mouse wheel) turns a held object. **F** brings it close to inspect.
- **Hold T** to wind up a throw. Letting go places things gently and stands them upright.
- **Tilt** a kettle, jug or watering can over a container or garden bed to pour.
- **Paper sheets on Leo's desk:**
  - hold one and press **E** to crumple it into a ball (with a crinkle sound)
  - **E** on a ball smooths it out again
  - **X** tears a sheet in two
  - a wicker dustbin to throw the balls into
- **Whiteboard on Leo's room wall** with 4 markers (black, blue, red, green) and a duster:
  - pick up a marker and draw on the board
  - the duster rubs it out gradually
  - drawings are saved
- **Phones:** a carry bar with Turn, Tilt, Look, Crumple, Tear and Place.

## v12.0 — Build mode and the growing garden
- **🔨 Build** in the top bar opens a catalogue tray with these tabs:
  - Furniture (chair, table, stool, bench, cot, shelf, cabinet, lantern, pot, basket, sack)
  - Trees (mango, jackfruit, guava, coconut, areca, young banyan)
  - Plants (tulsi, hibiscus, jasmine, marigold, fern, potted plant)
  - Fences (bamboo, wooden, stone wall, hedge, gate)
  - Paths (stone, mud, stepping stones; drag to lay a path)
  - Outdoor (garden bench, haystack, bird bath, garden bed)
- **Placing and editing:**
  - a pulsing preview shows where it will go
  - **R** or the wheel turns it
  - tap a placed thing to Move, Turn, Copy or Delete it
  - Undo and redo go back 50 steps
  - everything you build is saved
- **Paint tab:** colours for the outside walls, inside walls and roof.
- **Kitchen garden** in two beds, plus any garden beds you place:
  - 6 crops: tomato, green chilli, brinjal, okra, curry leaves and banana
  - plants show their stage: seed → sprout → leafy → flowering → fruiting → ready
  - they only grow while the soil is wet, and dry soil makes them droop
  - water by tilting the watering can or tapping with it; rain waters everything
  - harvested vegetables go to the kitchen for cooking
  - growing speed is adjustable (1 day = 10, 5 or 1 minutes)

## v13.0 — Everything: tinkering, power, inventions, making, science, filmmaking and the bible world (latest)
- **🧰 Tinker tab (contraptions with real physics):**
  - parts: plank, short plank, block, wheel, ball, domino, ramp, lever stand, bucket, bicycle bell, fan, axle rod
  - joining tools: 🔗 Glue, ⚙ Hinge/axle (a wheel spins on its axle), 〰 Spring, 🪢 Rope, ✂ Unjoin
  - bells ring when hit, and a switched-on fan blows things in front of it
- **Chain reactions:** ▶ Run plays the physics in slow motion with a camera that follows the action. ⟲ Reset parts puts everything back where you set it up.
- **Pulley hoist:** tap it to haul a basket up or lower it down.
- **Zipline:** place two posts, stand by one and press **Z** to ride. Space lets go.
- **💧 Water power (bamboo pipes):**
  - a pipe with its high end in the stream, the well, the pond or under another running pipe carries water
  - the water pushes wheels round, fills buckets (which get heavy, so levers tip) and rings bells
  - it also waters garden beds below it
- **🌬 Wind power:**
  - pinwheels and a windmill spin with the Wind slider
  - a fast windmill lights its lamp and pumps water at its foot, so it can feed pipes
- **🚲 Leo's old bicycle** by the shed:
  - find its 6 missing parts (chain, two wheels, seat, bell, basket) around the shed, garden, mill and house
  - carry each part to the bike to fit it
  - then press **Enter** (or tap 🚲) to ride: W pedals, A/D steer, R rings the bell, Space gets off
- **📓 Invention notebook** (top bar or **J**):
  - 12 inventions with sketch notes, parts checklists and results: auto biscuit feeder, well bucket elevator, mango picker, rain alarm, mosquito-net door, bamboo shower, solar water heater, paper-cup phone, garden sprinkler, back-scratcher, kite reel, lazy fan pull-string
  - parts are found by picking things up
  - building one is a gamble: it works, works too well, or backfires (biscuits everywhere!), and each failure gives a version-2 idea
- **🎨 Making:**
  - **Kolam** on the courtyard stones in rice-white, red, yellow, green or blue, with ×8 / ×4 / no symmetry. Rain slowly washes it away.
  - **Clay** pot, elephant and little hut that dry from dark to terracotta in the sun.
  - **Painting easel:** tap it to paint the view in brush strokes. The painting goes into the album.
  - **Pebbles and flat stones** for cairns and pebble art.
  - **Paper crafts:** with a sheet in hand, **O** folds a boat that floats on the stream and drifts with the current, and **L** folds a plane that glides.
  - **Music corner:** 5 tuned bottles, a pot drum and bamboo chimes, with ● Record loop.
- **🧪 Science tab:**
  - Float or sink (a tub of water with test objects)
  - Which pot heats fastest (live chart)
  - a rainbow from a glass of water in the sun
  - a shadow clock
  - sprouts on wet cloth that grow over days
  - a weather station with rain, wind and temperature charts
- **🏕 Outdoor:**
  - treehouse kit (climb the rope ladder by tapping)
  - blanket fort (a real cloth thrown over sticks)
  - stream dam: stones back the water up into a pool that overflows
  - campfire: light it, roast corn, then eat it
- **🎞 Filmmaker tools** (in the 🎬 Cinematic bar):
  - **Storyboard and timeline:**
    - shot cards with a move (hold, dolly, pan, crane, orbit, push), length, time of day, weather and a subtitle
    - reorder or delete cards, then Preview or 🎞 Render all into one MP4
    - subtitles are burned into the video
  - **Your own music or voice** added under rendered videos
  - **Export presets:** 9:16 Shorts, 16:9 YouTube, 4K still, and a thumbnail with a big title
  - **📸 Photo album:** stills and paintings with captions, plus a collage export
  - **🎥 Invention reels:** switch on in the notebook to record each invention attempt as a 7-second vertical clip
- **🌳 Bible world:**
  - **The ancient banyan** in its own level meadow about 100 m west of the house, with a new trail to it. It has hanging aerial roots you can **swing on** (W pumps) and a stone bench for a quiet moment.
  - **The watermill is now a walk-in workshop:** a workbench with tools and a sketch, shelves of jars, a half-built cart and a kite frame.
  - **The cabin** beside it: log walls, a cot, a table and crates.
  - **Episode pond switch:** off by default, as the bible says. A meadow replaces it until an episode needs a pond.
  - **Bible lighting looks** in one tap: Warm daylight, Soft cloudy, Misty morning, Monsoon, Evening.
  - **📝 Chore note from Amma & Appa:** water the garden, draw a bucket from the well, cook lunch, write the plan on the whiteboard. They tick off by themselves as you do them.

---

### Controls (latest version)
| | Computer | Phone |
|---|---|---|
| Walk | W A S D, Space jumps, Shift runs, C crouches | Left joystick |
| Look | Drag the mouse | Drag |
| Fly / Walk | V | Walk / Fly buttons |
| Carry / drop / throw | G / G / T | Tap a small thing |
| Move things mode | M | Move button |
| Places | Places menu or 1–9 | Places menu |
| Quality | Top bar ⚡ ◐ ✦ | Top bar |
| Cinematic | N or 🎬 | 🎬 |
| Stats / Benchmark | H / B | Controls → Layout & quality |
| Turn / inspect held thing | R + drag or wheel / F | Carry bar |
| Crumple / tear / fold paper | E / X / O boat, L plane | Carry bar |
| Throw (hold to charge) | Hold T | Throw button |
| Build mode | 🔨 | 🔨 |
| Notebook | J or 📓 | 📓 |
| Storyboard / Album | U / Y | 🎬 bar |
| Zipline / bicycle | Z / Enter | 🚲 button |
| Pause physics / Undo | P / Ctrl+Z | Controls panel |

## v13.5 – v13.6
- Staged loading with an animated progress screen and load timer; shaders compile in parallel; faster startup physics.
- Stairwell railing clash fixed; edge smoothing, gentler sharpening and steadier auto resolution to reduce flicker.

## v14.0 — Arcane, director and app
- **Arcane look** (default): a time-of-day colour script drives cool teal/violet shadows, warm gold/orange light, coloured rim light, painted surfaces and a matching grade; Natural / Painted / Arcane switch and an Arcane strength slider in the menu.
- **Any laptop**: quality measured on the device the first time you step in (Lite / Balanced / Beautiful), look cost scales per tier, 30 fps battery cap, recovery from graphics resets, safe fallback when float render targets are missing.
- **Auto director** (I): cuts between drone, tracking, low hero, wide, over-the-shoulder, close-up and establishing shots; 1–6 pick a shot; won't cut mid-pour.
- **Link options**: director, cam, hud, time, dayspeed, style, weather, season, autostart.
- **Episodes**: six one-click setups; title and end cards with your channel name in renders.
- **Soundscape**: dawn birds, midday cicadas, crickets and frogs after dusk, a far temple bell, the mill wheel.
- **Leo emotes** (Shift+1…6 or 😊): wave, laugh, think, point, cheer, sit; in first person the camera cuts to a close-up while he does it.
- **Season** switch in the menu; **installable app** (PWA) with offline cache on the GitHub Pages link.

## v15.0 — Physics and movement
- **Movement**: speed builds up and slides to a stop; tap for a hop, hold for a higher jump; a short grace to jump after stepping off an edge and a buffered jump before landing; landing dip and stumble after big drops; slower uphill and faster downhill; footsteps by surface; wading slows you in the stream; gentle first-person head bob and lean (Menu switch); Leo squashes on landing.
- **Materials**: wood, metal, rubber, cloth, paper, fruit, glass, ceramic, clay and stone each have their own grip, bounce and impact sound (metal clangs, glass clinks).
- **No tunnelling**: small fast objects are traced along their path and bounce off walls instead of passing through.
- **Pushing**: Leo nudges light things (kick a ball) and slowly slides furniture he keeps leaning into.
- **Wind**: paper and cloth drift outdoors.
- **Catching**: click, F or the 🫴 Catch button when something flies at you; slow ones are caught automatically (Menu switch); fumbles on very fast throws; catches in a row are counted.
- **Breaking**: glass, plates, cups, vases, clay pots and coconuts crack on a medium knock and shatter into pieces on a hard one (coconuts split in two); Reset restores everything; Menu switch to turn breaking off.
- **Holding**: buckets, cans, kettles, baskets and lanterns are held by the handle and swing; heavy things slow Leo; heavy furniture can be dragged; a ghost shows where a carried thing will land; hold T to see the throw arc; shaking a jar or can rattles.
- **Bike** coasts and keeps momentum, rolls faster downhill and leans into turns.

## v16.0 — Leo and Teo
- **Leo** now matches the design sheet: 12, medium-to-deep brown skin, black curly hair with a few brown streaks, clean face (no goggles, bandage or freckles), loose olive tee, khaki shorts and rubber sandals.
- **Teo**, Leo's young golden retriever: golden coat, cream chest, floppy ears, feathered tail, red collar with a gold paw charm; walk, trot and run gaits, sit, lie down, sleep, sniff, head tilt, tail wag by mood, shake, hop.
- **Teo's behaviour**: follows the path Leo walked (doors, furniture, stairs), keeps a little behind, sits when Leo stops and lies down after a while, sniffs around, catches up when far, sleeps in his dog bed at night, splashes in the stream and shakes off, nudges small things he runs into.
- **Playing**: throw a ball and Teo fetches it and drops it at Leo's feet; give him the bone to chew; treats (laddoo or idli) earn a trick — sit, paw or roll over; click him to pet him; Q calls him, Shift+Q makes him stay; on phones the 🐕 button and the Use label ("Pet Teo", "Give Teo the bone").
- **Filming**: the auto director adds Leo-and-Teo two-shots and Teo close-ups; three new episodes (Fetch in the courtyard, Teo's nap, Evening walk to the banyan); Teo reacts to Leo's emotes (cheer, wave, laugh, sit).

## v16.1 — More dog
- Zoomies after a play-bow, tail chasing, scratching an itch, rolling in the grass, yawning and stretching when he wakes.
- Food and water bowls by his bed that he visits now and then.
- Buries his bone in the garden after chewing it, and digs it up a while later.
- Catches a thrown ball in mid-air when it comes close.
- Scared of storms: tail tucked, whining, he hides by Leo until it passes.
- Barks and tilts his head at the temple bell.
- Muddy paw prints across the floors after rain or the stream (they fade; Reset clears them).
- Eight tricks for treats — sit, paw, roll over, lie down, spin, high-five, play dead, speak — and he remembers each one he has learned.
- Sleeps at the foot of Leo's bed when Leo is in his room at night; licks Leo's face or nudges his hand when petted.

## v17.0 — Creatures of the hill
- **Birds that land**: sparrows and mynas hop, peck and scatter to the roof or trees when Leo or Teo comes close, then come back; crows on the roof ridge and the well (caw), pigeons on the eaves (coo), green parakeets that fly between the trees (squawk), a kingfisher that dives into the stream and returns to its perch.
- **Farm**: hens and a rooster by the cow shed (pecking, clucking, scattering from Teo; the rooster crows at dawn); a cow with a bell, her calf and two goats grazing the pasture, mooing and bleating, lying down at dusk.
- **Small life**: butterflies in six colours that rest on flowers and flutter off; bees with a soft buzz; moths circling lamps at night; geckos on the walls by the lamps (with their clicks); bats at dusk; an owl in the banyan at night; frogs along the stream in the monsoon that hop away; snails after rain; an ant trail by the kitchen.
- **Palm squirrels** race up and down the banyan and a tree near the house, forage on the ground and dash back up when someone comes.
- Day, night, rain and season decide who is out; Teo chases birds, hens and squirrels; the auto director sometimes cuts to wildlife; new episode "Morning on the farm"; Menu → 🐾 Creatures: off / few / lots (Lite quality uses fewer).

## v17.1 — Full retest fixes
- "Teo, come!" (Q, Menu or 🐕 button) now works whatever Teo is doing: he stops chasing his tail, zooming, scratching, rolling, eating or chasing birds and comes to Leo; if he was chewing a toy he drops it first. A fetch, a trick or digging still finishes first.
- The game can no longer freeze from a single glitch: each add-on (Teo, creatures, director, emotes, physics, ambience, touch controls) runs guarded, and Teo resets himself to following Leo if anything goes wrong.
- Checked again from scratch: loading, walking, jumping, third person, carrying, throwing, breaking, doors, Build, the well → can → garden loop, bike, swing, auto director, episodes, recording (Esc stops), Teo, creatures, menu switches, Lite quality and the phone controls.

## v17.2 — Phone layout fix
- On phones, the joystick and action buttons now hide while the Menu panel, shots, reset menu or episode list is open, so they never sit on top of the settings. They come back as soon as the panel closes.

## v17.3 — Phone Menu overlap fix
- The joystick and touch buttons also hide while the ☰ Menu or Today's list is open, so menu buttons never sit under the controls.
