# THE GRAND HEIST — Stage 2

12 December 2026 · Meridian City · Single-player WebGL 2 playtest

## Play and delivery

Project folder **D:\Games\moneyhoest game\the grand heist**

Double-click **Play Game.bat**. From Wren’s starting position, look right for the lit pavilion called The Lantern, about 12 metres away. Approach a crew member and press E. Choose a line with a number key, the mouse or arrows and Enter. Escape closes the conversation. The Prism stand beside the tree offers three pattern lengths. Press R to reset the board. The original bank tour still begins straight ahead.

The updated [README](README.md) covers controls, hosting and source layout. The [asset manifest](ASSET_LICENSES.md) covers the original models, procedural assets and distributed library notices. [Stage 1 report](docs/Stage-1-report.md) is retained as a historical snapshot. The local Git tag `pre-stage-2` identifies the verified baseline at `498c50a`.

## Changes

- Shared Blender rig helpers support two exported GLBs. Wren has revised sleeves, trousers, hood, metal mask trim, stitching, footwear, glove details and fabric shading. Skeletal gait phases follow measured displacement, with smoothed turning, crouch, jump and landing poses. Rapier changes the physical capsule height from 1.78 m to 1.39 m and checks the full standing space before expansion.
- The cast module has 27 named residents and crew at Busy, 23 at Regular and 14 at Light. The wardrobe shares geometry and caches material variants. Authored waypoint paths, proximity checks and Rapier shape queries govern walking and yielding. Seated, working and talking poses, varied timing and head movement provide ambient activity. Distance, floor and camera-frustum checks reduce animation work. Uniformed stewards react briefly to nearby movement or jumping and resume ambient activity.
- Vale, Lumen, Rook and Sable meet at The Lantern. Their data includes roles, clothing and mask palettes, routes, introductions and branching replies. Portraits are rendered on demand from the cast models and cached. Conversations frame the speaker, lock gameplay input and support keyboard and mouse selection.
- Prism is an independent symbol-matching table game. Trio, Quintet and Octave use 3, 5 and 8 tiles. The game retains a solved or missed pattern until reset or a new difficulty. It has no effect on doors, access or progression.
- Revised materials, curved foliage, reception signs, display posters, furniture, desk props, street furniture, vehicle trim, softened light transitions, a moving title camera, pavilion lighting and dust add detail. Web Audio generates abstract chatter, room and city transients, footsteps, score and interaction chimes after user activation.
- The public build remains static and browser-native. The standalone platform adapter is preserved. There are no publisher SDKs, external CDN assets, advertisements, combat, pursuit, complete missions, multiplayer or progression systems.

## Executed tests

The original Chrome suites passed before source edits. No npm dependency versions were changed. Stage 1 regression scripts were rerun after implementation. Stage 2 supplements them with two additional scripts and moving production measurements.

| Executed check | Result |
| --- | --- |
| Blender 5.3 background runs | Both scripts exported successfully. Shared helper uses a material setting deprecated for Blender 6. |
| tests/play.js | Passed the original bank round trip, sprint, walk, jump, landing, crouch, closed door, open and close, descent, gold interaction, return climb, wall and camera contact, side-room checks, orbit, presets, restart, pause and menu. |
| tests/options.js | Passed fullscreen, pointer lock, resizing, saved settings, volume and AudioContext running/suspended state. |
| tests/living.js | Passed density changes, unique IDs, walk and bone motion, conversations with four crew, civilian and steward, dialogue input lock, Prism failure/reset/success, abstract awareness, player contact and a low-ceiling fixture. Wren stopped about 0.622 m from another character’s centre. Standing remained blocked until Wren moved clear. |
| tests/walk.js | Passed keyboard travel from the normal spawn to Prism and Vale, leaving the puzzle, focus loss during conversation, and resumption. No positioning shortcuts were used in this test. |
| tests/publish.js | Passed static HTTP hosting under /games/meridian/ in an iframe. Reached the atrium by keyboard, paused and restarted. No failed requests or console/page errors in the final run. |
| Play Game.bat | Started Vite on loopback port 5197, then verified the menu in installed Chrome through the fallback. A second server invocation recognized the existing instance and retained its token. |
| Stop Game.bat | Stopped the project server. A follow-up HTTP connection returned ECONNREFUSED. Server left stopped. |
| Build Game.bat | Passed Vite build, automatic Python ZIP creation, archive integrity and file-by-file comparison with dist. |

Some automated checks use development-only positioning for reproducible interactions, under-ceiling testing and screenshots. Other tests use the normal spawn, controls and public build. The casts use randomized appearances. Individual playthroughs can differ from the captures.

Visual inspection prompted changes to the pavilion light pole, foliage clearance, uniform caps, face detail and dialogue framing. An interaction targeting error between adjacent characters was corrected by weighing the camera direction. A route test originally walked into a new street bin. The test now walks around the obstacle. The steward reaction test follows the moving character’s position. A shader compilation warning from ANGLE concerned gradients and FXAA during an early preview. No critical browser errors remained in the final runs.

## Production measurements

AMD Ryzen 7 7435HS, NVIDIA GeForce RTX 4050 Laptop GPU via ANGLE D3D11, approximately 16 GB system RAM. Chrome 159.0.8154.58 headless, 1280 × 720, High, Busy crowd, local production iframe. Navigation to Play took **3.884 seconds** in this run. [Raw data](docs/benchmark.json)

| Moving segment | Square | Atrium |
| --- | ---: | ---: |
| Travel along Z | 6.01 m | 9.41 m |
| Duration | 3.507 s | 5.300 s |
| Active cast | 27 | 27 |
| People passing visibility filters | 13–15 | 8–12 |
| Frame intervals sampled | 505 | 696 |
| Median interval | 7.0 ms | 7.3 ms |
| 95th percentile | 8.0 ms | 11.1 ms |
| 99th percentile | 8.6 ms | 14.9 ms |
| Maximum interval | 9.4 ms | 17.4 ms |
| Callback rate | 144.0/s | 131.3/s |
| Reported used JS heap at end | 58.3 MiB | 72.1 MiB |

These are short, local animation callback measurements during actual movement. They do not establish displayed FPS, GPU frame time or sustained performance. Visibility counts include characters that may be occluded. Chrome’s JS heap estimate excludes much of the browser, GPU and engine allocation. It is not a total memory measurement.

## Publishing artifacts

- **The Grand Heist - Stage 2 Web.zip** contains eight files totalling 4,679,428 bytes before ZIP compression and 1,565,539 bytes in the ZIP. It includes index.html at root, two scripts, CSS, two GLBs and both library notices. No batch files or development dependencies are packaged. A scan found no loopback or absolute Windows paths in production HTML, CSS and JavaScript.
- **The Grand Heist - Stage 1 Web.zip** remains in the project root. SHA-256 before and after was `7577B03F25C24ECB8001B4CB9E8EA5A33377F9DA8B48F9F9BA5756BB1D5E741A`.
- Both ZIPs and dist are generated outputs and excluded from the source commit. Build Game.bat now refreshes the Stage 2 ZIP if Python is available. Players only need a compatible browser.

## Actual Chrome captures

[Menu and Wren](docs/menu.jpg) · [Square](docs/populated.jpg) · [Street and terrace](docs/square.jpg) · [Civilians](docs/people.jpg) · [Visitor](docs/civilian.jpg) · [Lobby](docs/lobby.jpg) · [Steward](docs/security.jpg) · [Crew](docs/lantern.jpg) · [Dialogue](docs/dialogue.jpg) · [Prism](docs/prism.jpg) · [Solved board](docs/match.jpg) · [Crouch](docs/low.jpg) · [Gallery](docs/vault.jpg) · [Production](docs/production.jpg)

## Remaining limits

- The art is stylized. Facial animation, recorded dialogue, photorealistic humans, precise foot placement and full cloth simulation are absent. Some limb, accessory, seat and foot intersections or sliding remain possible. Crew members share a base silhouette and differ mainly by proportions, outfit and mask finish.
- Navigation uses short authored paths and local steering. A blocked person can wait or turn around. There is no general city navigation mesh. Traffic is static, lifts are decorative and only the original two levels are explorable. Dialogue pauses the surrounding simulation and animates the speaker.
- The launcher was executed from PowerShell in the restricted workspace. The default-browser request did not respond there, so the Chrome fallback was used. An unrestricted File Explorer double-click and a fresh network install were not verified.
- Automated tests checked audio activation and suspension, without a subjective listening pass. Hosting tests used local HTTP. Live HTTPS, other browser engines, lower-end machines, long-duration performance and platform approval for CrazyGames, Poki, GameDistribution and itch.io remain unverified. A host may restrict pointer lock, fullscreen, audio or storage.

Development stops at Stage 2.