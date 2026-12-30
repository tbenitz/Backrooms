# Backrooms

[Start in the yellow offices](https://tbenitz.github.io/Backrooms/) or choose any of 16 floors. Headphones help you locate distant footsteps. The pause menu has separate switches for sound, scares and flicker. Scares off disables pursuit and surprise sounds.

## Escape

The green door leads down one floor. Each floor also has four concealed stairs deep in the maze. Use **F** to inspect the walls. Stand within a metre, face a hairline crack, press **E** and wait for the wall to rise. The stairs skip ahead up to three floors. Both routes out of the Undercroft take you to the surface. There is no automatic restart.

The opening floor keeps the uploaded room and extends its low ceiling through empty suites, broken partitions and rows of columns. The first stretch is clear of freestanding props. Look for a head or shoulder leaning around a doorway. Staring can make the figure draw back. Sometimes there is only the sound of an extra pair of footsteps. Turn off **Flicker** to disable light cuts and camera jolts.

A creature can hear, see or track you depending on its senses. Encounters are nonlethal. Creatures keep their centre at least eight metres away and withdraw if you approach. They cannot send you back to the entrance or change floors. Objects remain in place even when you walk right up to them.

| Key | Action |
|---|---|
| WASD / Shift | Walk / run |
| Mouse or arrow keys | Look |
| F | Toggle flashlight |
| E | Use an exit or push a cracked wall |
| M / H | Show map / toggle route |
| Escape | Pause or change floors |

Changing floors from the menu generates a new layout. **New layout** reshuffles the selected floor. The first three floors progress from the original yellow office rooms into cubicles and wood-paneled executive suites.

## Field guide

| Floor | Resident | What to watch for |
|---|---|---|
| [00 · The Offices](https://tbenitz.github.io/Backrooms/?floor=0) | The Usher | Watch the edges of the yellow walls. It watches back. |
| [01 · Night Shift](https://tbenitz.github.io/Backrooms/?floor=1) | The Stapler | It holds still before springing across the empty desks. |
| [02 · Executive Suite](https://tbenitz.github.io/Backrooms/?floor=2) | The Director | Hold its gaze and the antlers start moving again. |
| [03 · Poolrooms](https://tbenitz.github.io/Backrooms/?floor=3) | Rippleback | Stand still in the water. It moves when you do. |
| [04 · Hotel Marlow](https://tbenitz.github.io/Backrooms/?floor=4) | The Widow | She moves between doorways when you turn your back. |
| [05 · Last Platform](https://tbenitz.github.io/Backrooms/?floor=5) | The Turnstile Choir | Keep your flashlight on the swarm to scatter it. |
| [06 · Lower Parking](https://tbenitz.github.io/Backrooms/?floor=6) | Slipjaw | It follows the trail your shoes leave when you run. |
| [07 · Wash & Fold](https://tbenitz.github.io/Backrooms/?floor=7) | The Fold | It retraces your steps about a second behind you. |
| [08 · Closed Stacks](https://tbenitz.github.io/Backrooms/?floor=8) | Booklight | The moth follows your flashlight, then drifts through the dark. |
| [09 · Glasshouse](https://tbenitz.github.io/Backrooms/?floor=9) | Trellis | The spider stirs where the grow lights go out. |
| [10 · Deep Freeze](https://tbenitz.github.io/Backrooms/?floor=10) | Rimejaw | It pauses, then runs in a straight line through the cold. |
| [11 · Night Ward](https://tbenitz.github.io/Backrooms/?floor=11) | The Orderly | This blind listener follows footsteps, especially when you run. |
| [12 · Steam Works](https://tbenitz.github.io/Backrooms/?floor=12) | The Stoker | Watch for the pauses between bursts of boiler pressure. |
| [13 · Screen Six](https://tbenitz.github.io/Backrooms/?floor=13) | Afterimage | A brief flash stills it. A steady beam draws it out. |
| [14 · After Hours](https://tbenitz.github.io/Backrooms/?floor=14) | Aisle Runner | It anticipates your turns and crosses the aisle ahead. |
| [15 · The Undercroft](https://tbenitz.github.io/Backrooms/?floor=15) | The Coil | It coils, darts forward and rests between sudden movements. |

## Running and testing

Serve the repository root through GitHub Pages or a local static server. The game runs in a desktop WebGL2 browser without a build step. A worker prepares geometry and lighting for the next landing during play. The renderer groups geometry by location, shares prop meshes, renders reflections at reduced resolution and adjusts pixel count with frame rate.

Run `npm test` to check the generated world, hunts and scares. The first checks 160 generated layouts, including closed passages, exits, floor order and object placement. The second checks all 16 residents against the distance limit with stationary and moving players. The third checks six visual encounter types, corner occlusion, sound panning and reset behavior.

## Credits

[Original Backrooms](https://sketchfab.com/3d-models/original-backrooms-e5c6b30995ff442d9852a1dd697aaef1) by [Huuxloc](https://sketchfab.com/rjh41), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The uploaded GLB remains intact. The game opens four passages, derives collisions, adjusts lighting and reuses embedded textures, vents and sockets.

The environmental and creature shaders use [16 surface textures](materials/CREDITS.md). The game includes 30 footsteps excerpted from [five recordings](audio/CREDITS.md). The metal crash and snarl were generated with OpenAI Sound and edited for the game. Other sounds and music are synthesized in the browser. Three.js r169 is bundled under the MIT license in lib/LICENSE.
