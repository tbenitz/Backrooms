# Backrooms

[Start in the yellow offices](https://tbenitz.github.io/Backrooms/) or choose any of 16 floors. Headphones help you locate distant footsteps. The pause menu has separate switches for sound, scares and flicker. Scares off disables pursuit and surprise sounds.

## Escape

The green door leads down one floor. Each floor also has four concealed stairs deep in the maze. Use **F** to inspect the walls. Stand within a metre, face a hairline crack, press **E** and wait for the wall to rise. The stairs skip ahead up to three floors. Both routes out of the Undercroft take you to the surface. There is no automatic restart.

The opening floor keeps the uploaded room and extends its low ceiling through empty suites, broken partitions and rows of columns. The first stretch is clear of freestanding props. A clatter around a blind turn, a figure darting through a gap or an abrupt rush can precede a real chase. Brief sightings cannot catch you. Turn off **Flicker** to disable light cuts and camera jolts.

A creature can hear, see or track you depending on its senses. If caught, you return to the floor entrance with your opened passages intact. Objects remain in place even when you walk right up to them.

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

| Floor | Resident | Escape tactic |
|---|---|---|
| [00 · The Offices](https://tbenitz.github.io/Backrooms/?floor=0) | The Usher | Break sight around two corners and switch off your light. |
| [01 · Night Shift](https://tbenitz.github.io/Backrooms/?floor=1) | The Stapler | Break its steady line of sight before the mantis springs. |
| [02 · Executive Suite](https://tbenitz.github.io/Backrooms/?floor=2) | The Director | Look away from the antlers before your stare provokes a chase. |
| [03 · Poolrooms](https://tbenitz.github.io/Backrooms/?floor=3) | Rippleback | Stop moving until the ripples fade, then wade away slowly. |
| [04 · Hotel Marlow](https://tbenitz.github.io/Backrooms/?floor=4) | The Widow | Keep her in view while you back toward an exit. |
| [05 · Last Platform](https://tbenitz.github.io/Backrooms/?floor=5) | The Turnstile Choir | Hold your flashlight on the swarm until the rats scatter. |
| [06 · Lower Parking](https://tbenitz.github.io/Backrooms/?floor=6) | Slipjaw | Walk between parked cars to leave no fresh sprint trail. |
| [07 · Wash & Fold](https://tbenitz.github.io/Backrooms/?floor=7) | The Fold | It copies your pace a second late, so double back around machines. |
| [08 · Closed Stacks](https://tbenitz.github.io/Backrooms/?floor=8) | Booklight | Lure the moth with your beam, then leave that spot in darkness. |
| [09 · Glasshouse](https://tbenitz.github.io/Backrooms/?floor=9) | Trellis | Stay beneath working grow lights to keep the spider at bay. |
| [10 · Deep Freeze](https://tbenitz.github.io/Backrooms/?floor=10) | Rimejaw | Step behind cover during the bear’s windup to dodge its straight charge. |
| [11 · Night Ward](https://tbenitz.github.io/Backrooms/?floor=11) | The Orderly | Walk quietly past this blind listener and avoid sprinting in its ward. |
| [12 · Steam Works](https://tbenitz.github.io/Backrooms/?floor=12) | The Stoker | Pass the crab when it pauses to vent its boiler. |
| [13 · Screen Six](https://tbenitz.github.io/Backrooms/?floor=13) | Afterimage | Flash your light briefly to stun it, then switch off immediately. |
| [14 · After Hours](https://tbenitz.github.io/Backrooms/?floor=14) | Aisle Runner | Change direction suddenly when the bird races to cut you off. |
| [15 · The Undercroft](https://tbenitz.github.io/Backrooms/?floor=15) | The Coil | Keep your distance when it coils and retreat during its recovery. |

## Running and testing

Serve the repository root through GitHub Pages or a local static server. The game runs in a desktop WebGL2 browser without a build step. A worker prepares geometry and lighting for the next landing during play. The renderer groups geometry by location, shares prop meshes, renders reflections at reduced resolution and adjusts pixel count with frame rate.

Run `npm test` to check the generated world, hunts and scares. The first checks 160 generated layouts, including closed passages, exits, floor order and object placement. The second checks 16 distinct pursuit strategies, wall collision, cover and turning around obstacles. The third verifies staged encounters, separation from the hunter, collision clearance and reset.

## Credits

[Original Backrooms](https://sketchfab.com/3d-models/original-backrooms-e5c6b30995ff442d9852a1dd697aaef1) by [Huuxloc](https://sketchfab.com/rjh41), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The uploaded GLB remains intact. The game opens four passages, derives collisions, adjusts lighting and reuses embedded textures, vents and sockets.

The environmental and creature shaders use [16 surface textures](materials/CREDITS.md). The game includes 30 footsteps excerpted from [five recordings](audio/CREDITS.md). The metal crash and snarl were generated with OpenAI Sound and edited for the game. Other sounds and music are synthesized in the browser. Three.js r169 is bundled under the MIT license in lib/LICENSE.
