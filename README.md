# Backrooms

[Play in Chrome](https://tbenitz.github.io/Backrooms/) with WebGL2. Choose a starting floor or use the green exit to descend. Sound, creatures and flickering lights start enabled. Toggle them separately on the opening screen or pause menu. **Scares off** turns off pursuit, distant apparitions and surprise sounds.

| Start | What to look for |
|---|---|
| [00 · The Offices](https://tbenitz.github.io/Backrooms/?floor=0) | A yellow office suite, buzzing ceiling lights and carpeted corridors |
| [01 · Poolrooms](https://tbenitz.github.io/Backrooms/?floor=1) | Glazed arches, reflected skylights, moving water and ripples from wading |
| [02 · Hotel Marlow](https://tbenitz.github.io/Backrooms/?floor=2) | Damp wallpaper, abandoned luggage, red patterned carpet and doors numbered 404 |
| [03 · Lower Parking](https://tbenitz.github.io/Backrooms/?floor=3) | Cars, wet concrete, low girders and dark parking bays |
| [04 · Steam Works](https://tbenitz.github.io/Backrooms/?floor=4) | Industrial pumps, rusted pipes, brick galleries and metal grating |
| [05 · Closed Stacks](https://tbenitz.github.io/Backrooms/?floor=5) | Green lamps, wood floors, card catalogues and aisles of books |

The six environments rotate after Level 05. Each descent generates a fresh 61 × 61 layout. **New layout** restarts the current floor with a new map. Changing the starting floor from the pause screen begins a fresh map at the selected level.

## Getting out

A green door leads down one floor. Near a pair of chimes, look for a thin amber seam. Stand close, press **E** and let the panel rise. Follow the stairs to skip ahead two or three levels. Green exits remain accessible with the secret panels closed.

Strange objects are staged at the ends of long sightlines. They vanish as you approach. A distant wire figure can appear and disappear. A separate creature watches, follows your footsteps and gives chase when it sees you. Sprint to gain distance, break sight around a corner and slow down. Your flashlight makes you easier to see. If the creature catches you, you return to the same floor entrance with opened passages intact.

| Key | Action |
|---|---|
| WASD / Shift | Walk / run |
| Mouse or arrows | Look |
| F | Toggle flashlight |
| E | Use exit or open secret panel |
| M / H | Show map / toggle route to green exit |
| Escape | Pause and adjust settings |

## Running the project

Serve the repository root through GitHub Pages or a static server. No build, CDN or account is required. A module worker prepares the next layout, geometry and lighting while you explore. The renderer batches architecture, limits pixel resolution on slow frames, and uses a lower-resolution reflected camera in water and wet parking bays. Floor changes blend views and crossfade audio.

Run `node test/world.mjs` for an optional dependency-free test of 100 seeded layouts. It checks connectivity, exits, secret stair access and placement of props and fixtures.

## Credits

[Original Backrooms](https://sketchfab.com/3d-models/original-backrooms-e5c6b30995ff442d9852a1dd697aaef1) by [Huuxloc](https://sketchfab.com/rjh41), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The uploaded GLB remains intact. The game opens four passages, derives collisions, adjusts lighting and reuses the embedded textures, vent and socket in generated architecture.

The 30 recorded footfalls are excerpted from [five field recordings](audio/CREDITS.md). The game varies playback, stereo position and room reflections. Other effects and music are synthesized in the browser.

Three.js r169 is bundled in lib/three.js under the MIT license in lib/LICENSE.
