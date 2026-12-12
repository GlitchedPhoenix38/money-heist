# Asset and dependency manifest

## Original project work

| Asset | Generator or source | Origin |
| --- | --- | --- |
| Wren, costume, geometric mask and skinned rig | tools/blender/crew.py → public/assets/models/wren.glb | Scripted mesh and materials created for THE GRAND HEIST |
| Civilian, employee and steward mesh, appearance and rig | tools/blender/rig.py and citizen.py ? public/assets/models/citizen.glb | Original scripted human mesh, wardrobe parts and accessories |
| Vale, Lumen, Rook, Sable and cast portraits | src/cast using the original Wren and citizen GLBs | Runtime wardrobe variations and Three.js portrait renders |
| The Lantern, Prism, subtitles and dialogue | src/environment/lantern.js, src/cast/roster.js and src/interactions | Original geometry, writing, game logic and text symbols rendered with the local font stack |
| Character motion | src/player/crew.js | Procedural poses and blends |
| Bank, city, vehicles, furniture, signage and exhibits | src/environment | Original geometry, instancing and canvas lettering |
| Tile, stone, wood, upholstery, windows, leaves and environment radiance | src/rendering/materials.js and src/environment/city.js | Generated in browser |
| Score, footsteps, crowd and office tones, air, door and interface sounds | src/audio/sound.js | Original oscillators, filtered noise and note sequence |
| Title and controls | index.html and src/ui | Original typesetting and inline vector paths. Uses system fonts without redistributing font files |
| Documentation screenshots | docs/*.jpg | Chrome captures of this game |

No external game art, audio, stock model or city plan is bundled. No additional license for the original project work is granted by this manifest.

## Distributed libraries

- Three.js 0.180.0 including add-ons, MIT. See [THREE-LICENSE.txt](public/THREE-LICENSE.txt).
- @dimforge/rapier3d-compat 0.12.0 including its WebAssembly payload, Apache-2.0. See [RAPIER-LICENSE.txt](public/RAPIER-LICENSE.txt).

Both notices are included in the web build. Development tools include Vite 5.4.21 (MIT), Playwright Core 1.62.1 (Apache-2.0) and Blender 5.3. They are excluded from the public archive. Package versions are tracked in package-lock.json.