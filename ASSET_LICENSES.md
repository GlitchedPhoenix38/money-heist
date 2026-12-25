# Asset and dependency manifest

## Original project work

| Asset | Generator or source | Origin |
| --- | --- | --- |
| Meridian limestone albedo, Stage 67 | public/assets/textures/meridian-limestone.png, generated 2026-12-25 with built-in image generation; 512px optimized palette PNG | Original generated neutral honed limestone swatch for mapping onto real mesh surfaces. Existing procedural normal/roughness maps remain project-authored; no external stock asset. Prompt: orthographic seamless warm grey-beige finely honed limestone, subtle natural pores and mineral fossil flecks, neutral diffuse light, full bleed, no text, perspective, objects or borders. |
| Stage 68 original crew crest/cuff 3D detail and motion polish | src/player/crew-detail.js and src/player/crew.js | Original beveled meshes attached to existing skinned crew bones, reused project materials and original procedural animation. No external models, images, recordings or logos. |
| Stage 67 architecture ornament | src/environment/architecture-detail.js | Original instanced bevelled stone and bronze real 3D meshes; no image billboards or new collisions. |
| Stages 35–44 original operations, district scenes and logic UI | src/missions, src/environment, src/interactions/paired-logic.js, src/ui | Original text, geometry, layout, props, cinematic paths and fictional logic using the existing project models/materials. No external art, recordings, SDKs or new music. |
| Rose Court/Salon, Glass Empire, Copper Works, Tide Terminal, memory/research/Eclipse annexes and memory carriage | src/environment/{masquerade*,glass-empire*,workshop*,black-tide*,below-meridian*,architect*,eclipse*}.js, src/missions/transit.js | Original code-authored 3D geometry, collision, inlays, sculpture, story and procedural carriage. |
| Aster Court, House of Hours, Dawnwater Walk and Glassleaf Pavilion | src/environment/aster.js, aster-layout.js, dawnwater.js and dawnwater-layout.js | Project-authored district geometry, materials, layouts and lore; existing project resources only. |
| Operation: Lantern Echo | src/missions/lantern-echo.js and shared mission framework | Project-authored story, objective definitions and cinematic paths using existing project models, puzzles and effects. |
| Field archive, street rooms, touch interface and relay | src/environment/arcades.js, src/missions/assignments.js, src/ui/touch.js | Project-authored geometry, text and controls using existing materials. No additional third-party assets. |
| Stage 9 Sunrise Study mosaic and optional gallery cue | src/ui/study.js, study.css; src/rendering/studyMarker.js | Original locally generated canvas art and Three.js ring geometry; no imported artwork |
| Stage 8 equipment housings and drone detailing | tools/blender/equipment.py → public/assets/models/halo.glb, ripple.glb and eclipse.glb; src/training/models.js | Original script-modeled beveled housings, annular supports, inset energy surfaces and procedural drone details; no third-party assets |
| Stage 8 energy effects and drone state cues | src/training/effects.js, models.js | Original procedural energy traces, rings, pooled effects, and state-driven light materials; existing original equipment assets unchanged |
| Stage 7 civilian tailored wardrobe and procedural motion | tools/blender/citizen.py → public/assets/models/citizen.glb; src/cast/motion.js and wardrobe.js | Original script-modeled garment details, two-link visual pose and existing original twill texture |
| Stage 7 civilian faces, hairstyles, optical frames and expression rig | tools/blender/citizen.py → public/assets/models/citizen.glb; src/cast/face.js and wardrobe.js | Original script-modeled geometry, skinning and procedural expressions; no external assets |
| Stage 7 shared costume, mask trim and fabric textures | tools/blender/crew.py → public/assets/models/wren.glb and src/player/crew.js | Original modeled details and locally generated weave |
| Bank interior fixtures, river panoramas and mint stamp | src/environment/interiors.js | Original instanced geometry and procedural canvas artwork |
| Lantern ceramics, coffee service, printed paper, shop windows and street fittings | src/environment/terrace.js and src/environment/streets.js | Original procedural canvas illustrations and instanced geometry. Uses the local serif font stack. |
| Stage 6 architecture, solar inlays, tower profiles, window emission mask and Foundry wear | src/environment/meridian.js, src/environment/skyline.js, src/rendering/materials.js and src/training/facility.js | Original instanced geometry and procedural textures generated locally |
| Crimson Dawn miniatures (sky notes, ingots, evening star, letter, Prism, astrolabe, dawn core) | tools/blender/dawn.py → public/assets/models/dawn.glb | Original Blender meshes and materials exported together. The runtime shares models for the ring puzzle and finale. |
| Operation: Crimson Dawn | src/missions, src/ui/menu.js, src/cast and src/audio/sound.js | Original story, HUD, shot paths, music motifs, synthesized cues, effects and challenge designs. Crew artwork uses the game renderer. |
| Stage 4 Wren detailing and Gold Gallery lighting | tools/blender/crew.py, src/environment/bank.js and src/rendering | Original geometry, materials and lighting |
| Stage 4 screenshots | docs/stage4/*.jpg | Actual Chrome captures of this project |
| Wren, costume, geometric mask and skinned rig | tools/blender/crew.py → public/assets/models/wren.glb | Scripted mesh and materials created for THE GRAND HEIST |
| Civilian, employee and steward mesh, appearance and rig | tools/blender/rig.py and citizen.py → public/assets/models/citizen.glb | Original scripted human mesh, wardrobe parts and accessories |
| Vale, Lumen, Rook, Sable and cast portraits | src/cast using the original Wren and citizen GLBs | Runtime wardrobe variations and Three.js portrait renders |
| The Lantern, Prism, subtitles and dialogue | src/environment/lantern.js, src/cast/roster.js and src/interactions | Original geometry, writing, game logic and text symbols rendered with the local font stack |
| Wren’s suit, glove and mask revisions | tools/blender/crew.py and rig.py | Original topology and scripted fabric folds |
| Halo, Ripple and Eclipse | tools/blender/equipment.py → public/assets/models/halo.glb, ripple.glb and eclipse.glb | Original Blender geometry and material nodes |
| Foundry hall, training drones, energy, dust, sparks and smoke | src/training/facility.js, models.js and effects.js | Original Three.js geometry, instancing and canvas textures |
| Character motion | src/player/crew.js, src/training/models.js | Procedural poses, equipment mounts and blends |
| Simulation score, drone, equipment, dialogue cues and ambience | src/audio/sound.js | Original synthesis and sequencing using Web Audio |
| Training UI and Stage 3 documentation | src/ui/training.js, training.css, docs/stage3/*.jpg | Original HUD and rendered Chrome captures |
| Bank, city, vehicles, furniture, signage and exhibits | src/environment | Original geometry, instancing and canvas lettering |
| Tile, stone, wood, upholstery, windows, leaves and environment radiance | src/rendering/materials.js and src/environment/city.js | Generated in browser |
| Score, footsteps, crowd and office tones, air, door and interface sounds | src/audio/sound.js | Original oscillators, filtered noise and note sequence |
| Title and controls | index.html and src/ui | Original typesetting and inline vector paths. Uses system fonts without redistributing font files |
| Documentation screenshots | docs/*.jpg | Chrome captures of this game |

No external audio, stock model or city plan is bundled. Stage 51 selectively incorporates licensed procedural PixelFX visuals as noted below. No additional license for the original project work is granted by this manifest.

## Distributed libraries

- Three.js 0.180.0 including add-ons, MIT. See [THREE-LICENSE.txt](public/THREE-LICENSE.txt).
- @dimforge/rapier3d-compat 0.12.0 including its WebAssembly payload, Apache-2.0. See [RAPIER-LICENSE.txt](public/RAPIER-LICENSE.txt).

- PixelFX (Patch and Hugo Duprez), selected diamond-wipe, pixel-dissolve, collect-burst and achievement plus core/PNG encoder at [5294518](https://github.com/patch-gg/pixelfx/tree/5294518ce7c72e48b6100a744596e0acf57f2826), MIT; [license and upstream notices](public/PIXELFX-LICENSE.txt). No Patch font, gallery, CLI, account or external service. Four transparent atlases under public/assets/visuals are generated reproducibly by tools/bake-pixelfx.mjs using the included licensed source.

All notices are included in the web build. Development tools include Vite 6.4.6 (MIT), Playwright Core 1.62.1 (Apache-2.0) and Blender 5.3. They are excluded from the public archive. Package versions are tracked in package-lock.json.
