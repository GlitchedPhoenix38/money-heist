# THE GRAND HEIST

Stage 3 is a single-player game for desktop WebGL 2 browsers. It has two modes. **Play** opens Meridian City. **Training** opens the Foundry simulator.

## Play locally on Windows

Double-click **Play Game.bat**. Keep the server terminal open while playing. The launcher checks for Node and npm, installs missing project packages, then starts or reuses the loopback Vite server on port 5197. It requests the default browser and uses a temporary Chrome preview if that request receives no response. **Stop Game.bat** requests shutdown from this project's server using its instance token. An unrelated process on the port will cause startup to fail.

This working folder already contains local packages. For a fresh checkout use a recent Node.js with npm and registry access. Tested with Node 26.13.0 and npm 11.20.0. The project folder can be moved as a unit while stopped. Do not copy a running server's .server.json file.

## Training

Choose **Training**, pick Easy, Normal or Hard and press **Start training**. The default encounters contain 3, 5 and 7 drones respectively. The Drones field overrides the count from 1 to 8. Clear all drones before Wren’s health runs out. Red orbs deplete health. A hit earns 25 points and a cleared Scout, Standard or Heavy adds 420, 740 or 1,450. The timer counts active session time.

Select **Halo** for single pulses, **Ripple** for rapid bursts or **Eclipse** for heavy energy impacts. Each has its own charge pool. Hold the left mouse button to repeat. Press R to refill the selected device. Switching devices cancels an unfinished recharge. Pause to restart, adjust settings or return to the main menu. A completed or failed simulation can be restarted immediately. No progress or score is carried into exploration.

**Settings** saves locally when storage is available. Set Camera shake to its leftmost position to disable it. Reduce graphics, shadows, resolution, crowd density, effects and drone count for slower machines. Dialogue volume controls synthetic conversation and crowd cues. Lines are subtitled.

## Explore

Choose Play. Turn right from spawn and walk about 12 metres to **The Lantern**, the covered terrace beside the street. Approach Vale, Lumen, Rook or Sable, face them and press E. Use the illuminated Prism stand on the edge of the terrace to match the displayed sequence. A failed pattern stays visible until reset. Both dialogues and the game support the mouse and keyboard.

For the original tour, walk up to the glass doors, press E, and continue past reception to the central stairs. Look for the middle gold exhibit on the right in the gallery. Walk back up to leave. Side rooms open off the aisles beside the stairs.

| Input | Action |
| --- | --- |
| WASD | Move relative to the camera |
| Mouse | Look around. Drag on the canvas if pointer lock is unavailable |
| Left Alt / Shift | Walk / sprint |
| Space | Jump |
| Ctrl or C | Hold to crouch |
| E | Talk, play Prism, open doors, read a directory or inspect an exhibit |
| Arrows, Enter or E | Navigate and choose during an interaction |
| 1 through 4 | Choose a reply or match a tile |
| R | Reset Prism or recharge the selected training device |
| Right mouse | Hold to aim in training |
| Left mouse | Send or repeat an energy pulse in training |
| Q | Change camera shoulder in training |
| 1, 2, 3 | Select Halo, Ripple or Eclipse in training |
| Escape | Leave an interaction, pause or return from a menu |

## Build and host

Double-click **Build Game.bat** to regenerate dist and, when Python is available, refresh **The Grand Heist - Stage 3 Web.zip**. Earlier archives are kept separately in the parent folder. Upload the archive contents with index.html at the hosting root or any subdirectory. Use an HTTP or HTTPS static server with JavaScript module MIME types. In an iframe permit scripts, pointer lock and fullscreen as appropriate. No tools or local server are needed by players accessing hosted files.

## Sources

- src/training contains the Foundry, shared balance data, simulation, opponents, device mounts, drone models and pooled effects. src/ui/training.js and training.css draw the briefing and HUD.
- src/main.js coordinates lifecycle, controls and fixed-step updates.
- src/environment, src/rendering and src/physics build and simulate the city.
- src/cast manages reusable models, cosmetic palettes, routes, portraits and cast records. The three density settings select 14, 23 or 27 people including the four crew members.
- src/player, src/camera and src/interactions control the crew member and tour.
- src/ui, src/audio and src/platform provide presentation and the standalone host adapter.
- public/assets/models contains the exported GLBs. Regenerate from the project root with `blender -b --factory-startup --python-exit-code 1 -P tools/blender/crew.py` and `blender -b --factory-startup --python-exit-code 1 -P tools/blender/citizen.py`. Both use tools/blender/rig.py. For the three original devices run `blender -b --factory-startup --python-exit-code 1 -P tools/blender/equipment.py`.
- tools/serve.js manages local server startup, reuse and shutdown.
- tests/play.js, tests/options.js, tests/living.js, tests/walk.js and tests/training.js run against the active dev server using installed Chrome. Run each with Node. Run `node tests/publish.js` and `node tests/arena-publish.js` after a build to check the static city and training iframes independently. Tests refresh captures and benchmark files in docs. The development QA object is only available on Vite with ?test.
- [Stage 3 captures and measurements](docs/stage3) include [the Foundry](docs/stage3/facility.jpg), [aiming](docs/stage3/aim.jpg), [action](docs/stage3/action.jpg) and [production](docs/stage3/production.jpg).
- docs contains [crew](docs/lantern.jpg), [dialogue](docs/dialogue.jpg), [Prism](docs/prism.jpg), [menu](docs/menu.jpg), [city](docs/square.jpg), [atrium](docs/atrium.jpg), [gallery](docs/vault.jpg), additional gameplay captures and [measurements](docs/benchmark.json).

See [development report](DEVELOPMENT_REPORT.md) and [license manifest](ASSET_LICENSES.md).