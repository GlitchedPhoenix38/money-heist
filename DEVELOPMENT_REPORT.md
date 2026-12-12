# THE GRAND HEIST — Stage 1 development report

12 December 2026 · Single-player browser prototype · Ready for personal playtesting

## Delivery

The requested sibling directory D:\Games\the grand heist was outside the session's writable root. Windows denied its creation. The separate project, launchers and this report are under **D:\Games\moneyhoest game\the grand heist**. No RELIC HUNTERS files were changed. No Stage 2 systems were added.

Double-click [Play Game.bat](Play%20Game.bat) to start. See [README](README.md) for the controls, source structure, build instructions and deployment. The server was stopped after testing. The public package is **The Grand Heist - Stage 1 Web.zip** in the project root. The source is tracked in the local Git repository. Generated dist, ZIP, caches and installed packages are intentionally outside version control.

## Implementation

Meridian Square connects to a fictional financial institution with a continuous atrium, waiting areas, desks, meeting and office spaces, storage and maintenance bays, decorative lifts and a lower exhibition hall. The double entrance, directories and exhibits are interactive. Exploration prompts lead to the gold collection. There is no mission simulation.

The Blender script creates Wren with an articulated rig, layered hood, harness, gloves, boots and faceted mask. Runtime motion blends idle, gait, turn, crouch, jump and landing poses. A fixed 90 Hz simulation uses Rapier's kinematic character controller, solid architectural colliders, moving door colliders and a stair ramp. A swept sphere shortens the orbit camera near obstacles.

Three.js uses instanced batches, shared geometry, region visibility, physically based materials, procedural normal and roughness maps, a generated floating-point environment panorama, contact shadows, filtered directional shadows, filmic tone mapping and optional bloom and FXAA. The audio engine synthesizes sounds and music after user activation. The standalone lifecycle adapter keeps platform concerns separate. No publisher SDKs, advertising or external CDN assets are present.

## Machine and setup

- AMD Ryzen 7 7435HS, GeForce RTX 4050 Laptop GPU, 15.82 GiB usable RAM, about 192 GiB free on drive D at inspection.
- Chrome detected NVIDIA hardware via ANGLE and D3D11. Default High at 100% internal resolution with 2048-pixel shadows. Other devices may receive different defaults.
- Blender 5.3.0, Node 26.13.0, npm 11.20.0, Vite 5.4.21, Three.js 0.180.0, Rapier 0.12.0 and Playwright Core 1.62.1.
- Registry access was denied. Installed package files came from local dependency trees and the installed tooling runtime. Checked versions with npm ls and reconciled the lock with npm install --offline --package-lock-only. A fresh online dependency download and automatic missing-package recovery could not be verified here. See [asset manifest](ASSET_LICENSES.md).

## Executed checks

| Check | Result |
| --- | --- |
| Blender background export | Exported Wren GLB. Removed duplicate mask faces and corrected the material nodes after inspecting Chrome captures. Blender warns about future removal of use_nodes. |
| Play Game.bat | Executed from PowerShell. Vite listened on loopback. Repeated launch recognized the running instance. The Windows default-browser command received no response in this environment. The fallback launched installed Chrome in headed mode and verified the Play button and rendered menu. A normal Explorer double-click outside this sandbox remains unverified. |
| Stop Game.bat | Instance acknowledged shutdown. Follow-up request returned ECONNREFUSED. |
| Build Game.bat | Vite production build passed. The physics payload is split into a separate module. |
| tests/play.js | Passed in Chrome. Exercised menu pages, four presets, movement, walk, sprint, crouch, jump, landing, closed-door collision, entry, descent, gold prompt, stair return, exit, closing doors, restart, mouse orbit, wall collision, focus pause and main menu. Development-only positioning was used for room and rear-wall checks. The main round trip used keyboard input. |
| tests/options.js | Passed. Verified saved options, resolution scaling, sensitivity, shadow level, volume settings, fullscreen, resize, pointer lock and running/suspended AudioContext states. |
| tests/publish.js | Passed. Served dist over HTTP at /games/meridian/ inside an iframe. Reached the atrium, paused and restarted. No external requests or console/page errors recorded on the final run. |
| Packaging | Seven files, 3,918,797 bytes uncompressed. ZIP size 1,415,194 bytes. Verified archive integrity and every file against dist. |

During testing a short Space press could be lost between ticks and an uphill traversal could snag on the top stair. A latched jump input, supplemental ground ray, short ground grace interval, ramp adjustment and small step allowance resolved the tested failures. The first iframe test host requested missing favicon resources. An inline icon on the host eliminated those requests.

## Measurements

Chrome 159.0.8154.58, headless, production iframe, High, 1280 × 720. The test timed requestAnimationFrame callbacks during two stationary five-second windows. Time from local navigation to Play was 4.285 seconds. [Raw data](docs/benchmark.json)

| View | Frames | Mean callbacks/s | 95th percentile interval |
| --- | ---: | ---: | ---: |
| Meridian Square | 720 | 144 | 7 ms |
| Grand Atrium | 720 | 144 | 7 ms |

These are short browser callback samples on this machine. They do not establish sustained displayed FPS during travel, thermal performance, performance over the internet or results on other hardware.

## Captures

[Main menu](docs/menu.jpg) · [Street](docs/square.jpg) · [Entrance](docs/outside.jpg) · [Crouch](docs/crouch.jpg) · [Jump](docs/jump.jpg) · [Closed doors](docs/closed.jpg) · [Lobby](docs/atrium.jpg) · [Boardroom](docs/office.jpg) · [Stair approach](docs/stairs.jpg) · [Exhibition](docs/vault.jpg) · [Inspection](docs/gold.jpg) · [Production iframe](docs/production.jpg)

## Remaining limits

- This is a playable foundation with stylized procedural detail. Character anatomy, fabric, vegetation, cars and interiors still need art polish for a photorealistic commercial release. Gaits are procedural and may slide or intersect clothing. Crouch does not shrink the physics capsule.
- The city has a bounded playable block, static traffic and non-enterable skyline towers. Upper tower levels and lifts are decorative. The selected operable doors are the sliding entrance pair.
- Lighting uses generated HDR radiance and approximated contact shading. There is no photographed HDRI, full screen-space ambient occlusion, real-time mirror reflection, or skeletal foot placement. Fine edges, transparency, lighting changes at boundaries and close camera angles can show artifacts. Lower presets reduce shadow and postprocessing cost.
- The score and effects are synthesized. Automated checks confirm audio state changes, without a subjective listening review. No long-duration soak test, cross-browser matrix, live HTTPS deployment or platform certification was performed.
- An embedding host can restrict audio, fullscreen, storage or pointer lock. Dragging provides a fallback for mouse look. Publishers still require separate integration and review. No platform work has started.