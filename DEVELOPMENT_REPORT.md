# THE GRAND HEIST — Stage 4

12 December 2026 · Single player · Desktop WebGL 2

Double-click **Play Game.bat**, choose **Play mission**, select a difficulty and choose **Start mission**. Space skips the current scene. [Controls and hosting](README.md) · [Asset manifest](ASSET_LICENSES.md) · [Stage 3 report](docs/Stage-3-report.md) · [Stage 2 report](docs/Stage-2-report.md) · [Stage 1 report](docs/Stage-1-report.md)

## Operation: Crimson Dawn

Wren’s crew is trying to steal a sunrise back from Meridian’s dream archive. The Lantern briefing introduces Vale, Lumen, Rook and Sable. Meet Vale outside, follow the light into the atrium, match a randomized Prism sequence and turn the dials. The beat countdown awards a bonus and leaves the puzzle playable if it expires. The gallery holds four fragments, a hidden letter and the dawn core. Lifting the core wakes a swarm of simulated echoes. Defeat them, then step into the seal to release the sunrise.

- The dossier is rendered live from the crew models. The briefing, arrival, complication and finale use timed camera tracks, letterboxing, fades, speaker gestures, portraits, subtitles, music and a skip control. The final view uses a second band of distant buildings visible only from the skyline camera.
- The objective graph, storage and scoring are in src/missions/campaign.js. dawn.js defines the route, optional dependencies and expiry, point values, rating rules, presets, shot data and crew lines. mission.js binds this operation to the cast, puzzles, mission objects, camera and existing simulation. A later mission can share the graph and director but will need its own staging.
- Mission mode retains the four crew and takes ambient residents out of simulation. Vale follows Wren to the entrance. Objective boundaries save Wren’s position, crew transforms, completed objectives, optional timer, difficulty, score, health, selected device and energy pools. Mid-encounter retries begin at the start of the wave. The active clock excludes pause and cinematics. Local best and checkpoint data are separate. Clearing a checkpoint preserves the best.
- The Stage 3 pool runs at gallery elevation using a bounded central aisle, shared hit checks and pooled effects. Hold F to focus in this encounter. The Foundry retains the original floor and drone presets. The Low effects setting reduces particles and disables extra flashes. Score states use overlapping synthesized notes, pulse rhythms and ambient noise. No real-world security, account, purchasing or publisher systems were introduced.
- Blender exports revised mask and clothing details and a single GLB with seven miniatures. The mission reuses meshes, materials, ring geometry and an instanced spark buffer. Original glass, gallery lighting and architectural inlays were revised. Inactive content stays resident but hidden for replay. Loading remains staged at startup. A fixed point-light budget reduces shader variants as Wren crosses regions.

## Verification

The seven existing suites passed before project edits. Git tag `pre-stage-4` points to ecaa867. The initial launcher attempt from a restricted working directory failed on Vite’s temporary configuration file. Running from the writable workspace root and changing to the project directory succeeded. Existing test selectors were updated for Free exploration and Training facility. Older screenshots and packages were preserved. The new runtime checks used installed Chrome and Playwright Core.

| Test | Observed outcome |
| --- | --- |
| tests/play.js | Passed menu screens, graphics presets, walking, sprinting, jumping, crouching, collisions, door interaction, descent, gallery tour, stair return, side rooms, orbit, wall camera, restart and focus pause. |
| tests/options.js | Passed pointer lock, fullscreen, sensitivity, resolution, resizing, stored settings, audio activation, suspension and resume. |
| tests/living.js and tests/walk.js | Passed 14/23/27 cast density, crew and civilian conversations, low clearance, steward reactions, Prism miss/reset/solution, keyboard travel to the Lantern and focus loss. |
| tests/training.js | Passed all three device controls, charge, aim, shoulder swap, hit feedback, defeat, Easy clear for 2,710 and six restarts. [Training results](docs/stage4/training.json) |
| tests/publish.js and tests/arena-publish.js | Passed nested static iframe city traversal, resize, pause, restart, drone action and public training completion. [City](docs/stage4/city.json) · [Foundry](docs/stage4/foundry.json) |
| tests/mission-state.js | Passed Easy start and cancellation, Hard eight-symbol puzzle, pause-aware 24-second timer, expiry, four dials, collected-item and crew restoration after reload, defeat, six retries, full restart, free exploration and blocked-storage fallback. Each Hard retry reported 93 geometries, 58 textures and 41 shader programs. [Results](docs/stage4/checkpoints.json) |
| tests/dawn.js | Passed the public Normal mission inside an iframe at /games/meridian/ using ordinary controls. Also checked incorrect input, reset, both bonuses, replay, and personal best after reload. An earlier run exercised scene skipping. [Run data](docs/stage4/production.json) |

The development fixtures position Wren for some regression and checkpoint checks. The separate public mission script uses the visible menu, movement keys, prompts, numbered tile and dial inputs, F and the mouse. It reads performance counters and UI text. It never sets game state, camera, health, time or position. It checks for an absent development QA object, console errors, page exceptions and failed or external requests.

The first mission test found that a newly saved position was missing from the live run when starting the swarm. The save routine now updates both copies. Capture review also led to revised staging for Vale, unblurred selection artwork, clearer camera framing, adjusted lighting and a new sunrise view. The full production mission was rerun after these changes.

## Final public run

Chrome 159.0.8154.58 headless on the NVIDIA GeForce RTX 4050 Laptop GPU through ANGLE D3D11. The static host served the 1280 × 720 iframe over loopback HTTP with the default High preset. Navigation to the Play mission button took 5.081 s. Measurement from the dossier through the results lasted 67.353 s. Active mission time on the results screen was 00:32. Normal cleared with 12/12 required, 2/2 optional, 6,400 loot points, 3,110 arcade points, 1,200 bonus points and a total of **10,710, S / Exceptional**. Reloading the page showed the same personal best.

| Segment | Intervals | Median ms | P95 ms | P99 ms | Max ms | Draw calls min / median / max | Visible cast |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Briefing | 2375 | 6.9 | 7.8 | 8.3 | 303.1 | 191 / 217 / 245 | 2–4 |
| Arrival | 645 | 6.9 | 7.8 | 8.3 | 33.5 | 228 / 228 / 241 | 1–1 |
| Travel | 3601 | 6.9 | 7.8 | 8.4 | 193.3 | 62 / 124 / 241 | 0–2 |
| Puzzles | 247 | 6.9 | 7.9 | 8.7 | 141.1 | 203 / 203 / 224 | 0–0 |
| Complication | 561 | 6.9 | 7.6 | 8.1 | 12.8 | 54 / 55 / 68 | 0–0 |
| Action | 818 | 6.9 | 8 | 8.5 | 125.2 | 55 / 147 / 360 | 0–0 |
| Finale | 1296 | 6.9 | 7.7 | 8 | 9.4 | 60 / 114 / 120 | 0–0 |

The cast contained four crew throughout. During action, 1–3 drones and 0–2 live orbs were sampled, with 103–107 geometries and 106 textures. The end-of-run JS heap estimate was 66.34 MiB. This excludes GPU and much browser memory. Four callback gaps over 80 ms occurred around the briefing, Prism approach, puzzle and swarm. Earlier cold runs had gaps exceeding one second. Shader preparation, automation, captures and other host work can affect these measurements. The cause of each stall is unresolved. These are requestAnimationFrame callback intervals. Displayed frame rates and GPU timings were not measured. Travel also includes uncategorized transitions and the results screen.

## Build and launch

- Play Game.bat started Vite on loopback port 5197 from the parent directory and returned HTTP 200. The managed default browser request received no response. The launcher opened installed Chrome and verified Play mission and Training facility. A second launch detected the same server. Stop Game.bat shut down the project instance, removed its instance file and a subsequent connection returned ECONNREFUSED. The server is stopped for personal testing.
- Build Game.bat produced **The Grand Heist - Stage 4 Web.zip**. Its 12 files total 7,966,681 bytes before compression and 2,207,257 bytes zipped. The archive contains root index.html, two JS bundles, one CSS file, six GLBs and two license notices. ZIP CRC, equality against dist and a scan for Windows drive paths, loopback references and the development QA hook passed. The archive excludes launchers, sources and installed dependencies. SHA-256 was `035acd58437b6d4e7268bd1ba4664300ca69cb8fce8c039f3986bc23d58bb83d`.
- Stage 1 and Stage 2 ZIPs remain in the parent directory. Stage 3 remains beside Stage 4. The three earlier hashes matched their starting values. The ZIPs and generated dist stay outside Git. The Stage 4 tag is `stage-4`.

## Captures

[Menu](docs/stage4/menu.jpg) · [Dossier](docs/stage4/selection.jpg) · [Briefing](docs/stage4/briefing.jpg) · [Crew](docs/stage4/crew.jpg) · [Arrival](docs/stage4/arrival.jpg) · [Markers](docs/stage4/markers.jpg) · [Production iframe](docs/stage4/production.jpg) · [Prism](docs/stage4/puzzle.jpg) · [Energy rings](docs/stage4/energy.jpg) · [Collectibles](docs/stage4/collectibles.jpg) · [Complication](docs/stage4/complication.jpg) · [Active encounter](docs/stage4/action.jpg) · [Extraction](docs/stage4/extraction.jpg) · [Finale](docs/stage4/finale.jpg) · [Sunrise](docs/stage4/sunrise.jpg) · [Results](docs/stage4/complete.jpg) · [Failure](docs/stage4/failure.jpg)

## Remaining limitations

- The game is stylized. Skeletal poses can slide or clip, the skyline is simplified, and lighting can bloom strongly near the core. Vale accompanies the entrance approach. The rest of the crew participates through cinematics and radio. The gallery drones use local steering.
- This is one short mission. The fastest route can finish quickly with focus assist. Normal was completed end to end. Easy initialization and Hard failure, timer and recovery were tested separately. Short retry tests cannot rule out long-session leaks. Dialogue is text with synthesized cues. Audio was checked for activation and settings without a subjective mix review.
- The actual BAT files ran under PowerShell. Explorer double-click, a fresh network installation, live HTTPS hosting, other engines, lower-end devices and publisher reviews were not exercised. An embedder can restrict pointer lock, storage, fullscreen and audio. The publisher SDKs remain out of scope.

Development stops here for Stage 4 playtesting.
