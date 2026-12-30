# Backrooms

[Enter the maze](https://tbenitz.github.io/Backrooms/) in desktop Chrome with WebGL2. Sound, jump scares and flickering lamps start enabled. Each has a separate switch on the opening screen and pause menu.

The green door takes you down one floor. Listen for a pair of chimes near an amber seam. Stand close, press **E** and wait for the wall to rise. Follow the passage down the stairs to skip ahead two or three floors. The regular exit stays accessible with every panel closed.

Each descent generates a new 61 × 61 floor around the original suite. Narrow passages open into column halls, galleries, offices, rings, elbows, crosses, doglegs and horseshoe rooms. Ceilings range from 2.7 to 5.4 metres. The lamp positions, power faults, dark areas, hidden stairs and objects move with each layout.

Listen for a receiver ringing off the hook, footsteps crossing the room or a knock behind the wall. Watch for a figure made of telephone wire. It can rush the camera but can't hurt you. There is no timer.

| Key | Action |
|---|---|
| WASD / Shift | Walk / run |
| Mouse or arrows | Look |
| F | Toggle the flashlight |
| E | Raise a secret panel or use the green exit |
| M | Show the floor plan and your trail |
| H | Toggle the route to the green door |
| Escape | Pause and change settings |
| New layout | Return to a newly generated level 00 |

## Running the project

Serve the repository root through GitHub Pages or any static server. The game loads its own local modules and GLB, with no build step or CDN. Room geometry is batched in sections and each floor gets a light map that accounts for walls and columns. The audio is synthesized in the browser.

Run `node test/world.mjs` to check 100 seeded layouts for connected passages, reachable exits, hidden stair access and prop placement. This optional test has no dependencies.

## Assets

[Original Backrooms](https://sketchfab.com/3d-models/original-backrooms-e5c6b30995ff442d9852a1dd697aaef1) by [Huuxloc](https://sketchfab.com/rjh41), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The uploaded GLB remains intact. At runtime the renderer opens four passages, derives wall collisions, adjusts lighting, extracts a vent and a socket, and samples the embedded wallpaper, carpet and ceiling textures across the generated architecture. The separate PNGs stay in the repository without a second download.

The props, wire figure and sound effects were created for this game. Three.js r169 is bundled in lib/three.js under the MIT license in lib/LICENSE.
