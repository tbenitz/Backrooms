# Backrooms

A first-person browser maze for desktop Chrome with WebGL2. Serve the root folder through GitHub Pages or a local static server. No build step or CDN is required.

Every load, **New layout**, and descent generates another 61 × 61 floor. Four passages connect the original suite to a maze of galleries, colonnades and dead ends. The green door takes you down another floor. There is no time limit or enemy.

| Key | Action |
|---|---|
| WASD / Shift | Walk / run |
| Mouse or arrows | Look |
| F | Flashlight |
| M | Floor plan with trail |
| H | Toggle escape route on the map |
| E | Descend near the exit |
| Escape | Pause, mute or start a new layout |

## Assets

[Original Backrooms](https://sketchfab.com/3d-models/original-backrooms-e5c6b30995ff442d9852a1dd697aaef1) by [Huuxloc](https://sketchfab.com/rjh41), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The uploaded GLB is kept intact. The renderer cuts four openings, adjusts lighting, derives collision segments and reuses a portion of the embedded wallpaper atlas on generated walls. The separate PNGs remain available but are not downloaded twice.

Three.js r169 is bundled in lib/three.js under the MIT license in lib/LICENSE.
