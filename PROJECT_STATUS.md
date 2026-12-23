# Project status — The Grand Heist

- **2026-12-23 · Stage 7 character overhaul, checkpoint 2 (civilian faces and expressions).** Owner approved implementation and a single checkpoint 2 push to existing master without deployment. No new branch, PR, tag or deployment. Stage 5 hardware checks and Stage 6 visual verification remain deferred.
- **Git:** verified master baseline `9feae2e8ad0dbb266ce695fd8cddaf104cf876e3` (Stage 7 checkpoint 1). This document accompanies the authorized checkpoint 2 commit. Verify the current head before beginning another task.

## Stage 7 — civilian faces and expressions (checkpoint 2)

- Reworked the original [civilian generator](tools/blender/citizen.py): connected sculpted face with recessed eyes, nasal bridge, cheek/jaw profile, lip contours, ears, fitted scalp, cropped/swept/long/bun hair variations, outlined glasses instead of opaque discs and original uniforms/insignia. Added civilian-only face, jaw, nose, eye, pupil, brow and mouth-corner joints; retained existing body-bone names and rest transforms. Shared rig.py and Wren GLB unchanged.
- Exported `public/assets/models/citizen.glb` using Blender 4.3.2 (693,916 bytes; 25 material primitives; optional Draco unavailable, ordinary GLB export succeeded). Original assets and pose/wardrobe conventions retained.
- [Civilian face controller](src/cast/face.js) uses five subtle face profiles, independent blink phase, gaze, jaw articulation, brow and smile movements with distance-based neutral fallback. [Wardrobe](src/cast/wardrobe.js) selects compatible hair, eye and skin-derived palettes and neutral portrait expressions. No face controller is attached to masked crew.
- Crowd uses existing animation cadence and moods. During exploration dialogue, only the selected civilian face advances; the existing frozen body, navigation, physics and dialogue panel are preserved. Each text line triggers finite approximate articulation rather than phoneme/lip sync; it settles while the reader chooses a response. No intentional gameplay, collision, controls, saves, audio or mission changes.
- **Verification:** source and historical reference images reviewed; generated asset exported and a standalone neutral swept-hair Blender Workbench preview inspected and revised for hairline fit and nose integration. No game tests, game build, browser render, playthrough or performance measurements, by owner request. Browser rig transforms, all hair/cap/glasses variants, close-up clipping, blink and speech poses, portrait and seated/work compatibility remain unverified. The preview is an asset view, not in-game footage.

## Stage 7 — Wren and movement (checkpoint 1)

- Updated `tools/blender/crew.py` and exported `public/assets/models/wren.glb` with Blender 4.3.2. Shared crew geometry includes reinforced shoulders, pocket hardware, rear harness details, gaiters, boot trim and mask inlays. Existing material names and joint layout retained. GLB grew from 1,601,484 to 1,724,868 bytes. Optional Draco library unavailable, standard uncompressed export completed.
- `src/player/crew.js` separates twill from harness weave and blends toward linear stance travel for Wren in exploration. Airborne exploration suspends the walk phase. No changes to collision, movement speed, camera, equipment mount, checkpoint schema or mission scripts.
- Owner requested no tests. No game build, render or playthrough. Foot drift reduction, skinning, portrait framing, shared crew colors and clipping remain unverified. Civilian face and expression work is recorded above.

## Stage 6 — environment pass

- Checkpoint 3 adds [bank interior detailing](src/environment/interiors.js) to existing lobby and gallery batches. Reception has lamps and paperwork. The boardroom and private offices have original river panoramas, wall trim and desk accessories. Storage has document boxes and maintenance has vents and pipes. Six display cases have brass detailing and exposed ingots carry a mint stamp on High and Ultra.
- No build, tests or new render at owner request. Historical captures and source reviewed. When verification resumes, check desk and counter spacing, print orientation, glass reflections, stamp placement, nearby crew and mission pickup visibility.

- Checkpoint 2 adds [Lantern terrace detailing](src/environment/terrace.js) and [shopfronts and street fittings](src/environment/streets.js). Ceramic fan tiles, a shallow coffee shelf, pendant trim, tabletop props and an awning frame the existing gathering area. Seven storefront bays use three shared procedural window designs. Street fixtures include tree grates, lamp trim, drains and crossing lines. Paper artwork and tree grates are hidden on Low.
- No tests or new renders for checkpoint 2 at owner request. Historical café capture and crew routes informed placement. Confirm clearance behind the crew, Prism visibility, floor surfaces, shopfront orientation and the briefing/selection camera framing when verification resumes.


- Added [Meridian architectural details](src/environment/meridian.js), solar inlays, entry trim, atrium pendants, gallery lighting and vault markings, plus [three skyline profiles](src/environment/skyline.js). Foundry adds service channels, overhead trays and lane wear. See [design direction](GAME_DESIGN.md).
- Revised generated surface normals and roughness, aligned window emission to the facade grid, separated lit windows from reflections, and adjusted sky, fog, bloom, key light, fill and shadow bias. New light pools are hidden on Low and Foundry wear is limited to High/Ultra.
- Changes target rendering only. No intentional changes to gameplay, controls, mission state, saves, collisions, dependencies, assets downloaded from third parties or packaging.
- **Untested by owner request.** Source and historical reference captures reviewed only. No Stage 6 build, browser run, rendered preview, functional tests or performance measurements. Visual quality, shader compatibility, clipping, load time and frame pacing are unverified.

## Stage 5 — verified work

- Checkpoint 1 fixed dialogue camera wall clipping and hardened version-1 checkpoint validation without migrating or deleting valid saves.
- Checkpoint 2: fresh locked install, `node tests/foundation.js` and `npm run build` passed. Existing physics and save checks include the recorded Stage 4 checkpoint, in-memory fallback and best score retention.
- Added `node tests/stage5-regression.js`; passes deterministic campaign routing, prerequisites, optional cutoffs, save/retry snapshot, scoring and best retention for all three levels; real Rapier energy-combat simulation tests all difficulty presets, actual aimed hit/recharge, completion, defeat, reset and collider cleanup.
- Existing `tests/foundation-browser.js` passed with an external Chromium 158 SwiftShader binary instead of installed Chrome (640×440): public exploration walk/crouch/pause/menu, training launch/device selection/shoulder swap/restart, Crimson Dawn launch/skip/Continue, corrupted checkpoint rejected after reload; no page/console errors. No new project dependencies.
- Added `tests/stage5-production-smoke.js`; built subdirectory smoke passed in Chromium 158 SwiftShader (640×440): relative assets, exploration, Crimson Dawn start/skip/Continue, no development QA object, no external requests or browser errors. Full iframe playthrough remains outstanding.
- Added `tests/frame-profile.js` plus [measured results and hardware instructions](docs/stage5/README.md). It measures frame callback gaps, synchronous render/player/physics/crowd times, draw calls and program count. The software run captured an exploration entry stall with 16 new shader programs, plus severe steady-state gaps with no new programs. Hardware profiling is necessary; do not assume these software numbers reflect the RTX 4050 or change simulation timing to hide them.
- No production gameplay edits in checkpoint 2, because the evidence does not isolate a safe hardware performance fix. No new gameplay content, assets, dependencies or publisher SDKs; historical evidence retained.

## Outstanding gate

- Standard hardware-accelerated Chrome is absent. Temporary software-browser copies of the three extended suites used 800×500, screenshot suppression, 3× explicit locator/function wait limits, and a 70 s process cap; original test files and historical captures remain unchanged. Mission-state reached the cap; exploration reached crouch but failed the fixed-time jump assertion; training launched Normal and aimed/fired but timed out waiting for the first opponent to clear (five shots had been spent, no score). These are unresolved browser results, not proven gameplay defects or passes; verify the original suites on hardware. Historical Stage 4 production completion (10,710 points, 12/12 required, 2/2 optional) is evidence for that earlier version only.
- Remaining limitations: foot sliding/clipping, simplified skyline, bloom and frame hitches, one short mission, text/synthesized dialogue. Long sessions, lower-end hardware, other browsers, real mobile, live HTTPS and publisher acceptance not verified. Publisher SDKs not implemented.

## Resume here

- **Next proposed task:** Stage 7 checkpoint 3, remaining character motion and clothing polish, scoped after inspecting the current assets. Recommend a capable coding/3D reasoning model at High effort if rig changes are needed, otherwise Medium. Confirm the exact task/model with the owner before implementation. Do not begin Stage 8 yet.
- Keep tests deferred as requested. A future visual review should include Wren's mask, foot contact, shoulders during aiming, crew portraits and civilian facial expressions, dialogue, hair and uniform accessories.
- When testing is authorized, build and inspect the entrance, atrium, gallery, training hall and finale at multiple quality settings. Check floor inlays, transparency, lighting transitions, shadow artifacts and draw cost. Use [Stage 5 hardware instructions](docs/stage5/README.md) for the outstanding full regressions and hitch investigation. Keep Stage 5 and Stage 6 verification open until supported by results.
- Future remote writes need applicable owner authorization. Keep the AI playbook read-only and update this handoff at the next checkpoint.
