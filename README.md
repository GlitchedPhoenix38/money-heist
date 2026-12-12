# THE GRAND HEIST

Single-player Stage 1 exploration build for desktop WebGL 2 browsers.

## Play locally on Windows

Double-click **Play Game.bat**. Keep the server terminal open while playing. The launcher checks for Node and npm, installs missing project packages, then starts or reuses the loopback Vite server on port 5197. It requests the default browser and uses a temporary Chrome preview if that request receives no response. **Stop Game.bat** requests shutdown from this project's server using its instance token. An unrelated process on the port will cause startup to fail.

This working folder already contains local packages. For a fresh checkout use a recent Node.js with npm and registry access. Tested with Node 26.13.0 and npm 11.20.0. The project folder can be moved as a unit while stopped. Do not copy a running server's .server.json file.

Choose Play. Walk up to the glass doors, press E, and continue past reception to the central stairs. Look for the middle gold exhibit on the right in the gallery. Walk back up to leave. Side rooms open off the aisles beside the stairs.

| Input | Action |
| --- | --- |
| WASD | Move relative to the camera |
| Mouse | Look around. Drag on the canvas if pointer lock is unavailable |
| Left Alt / Shift | Walk / sprint |
| Space | Jump |
| Ctrl or C | Hold to crouch |
| E | Doors, directory or exhibit |
| Escape | Pause or return from a menu |

## Build and host

Double-click **Build Game.bat** to regenerate dist. Run `python tools/package.py` from the project directory to refresh the web ZIP after a build. Upload the archive contents with index.html at the hosting root or any subdirectory. Use an HTTP or HTTPS static server with JavaScript module MIME types. In an iframe permit scripts, pointer lock and fullscreen as appropriate. No tools or local server are needed by players accessing hosted files.

## Sources

- src/main.js coordinates lifecycle, controls and fixed-step updates.
- src/environment, src/rendering and src/physics build and simulate the city.
- src/player, src/camera and src/interactions control the crew member and tour.
- src/ui, src/audio and src/platform provide presentation and the standalone host adapter.
- public/assets/models contains the exported GLB. Regenerate from the project root with `blender -b --factory-startup --python-exit-code 1 -P tools/blender/crew.py`.
- tools/serve.js manages local server startup, reuse and shutdown.
- tests/play.js and tests/options.js run against the active dev server using installed Chrome. Run each with Node. tests/publish.js serves dist independently on an ephemeral loopback port and checks the embedded build.
- docs contains [menu](docs/menu.jpg), [city](docs/square.jpg), [atrium](docs/atrium.jpg), [gallery](docs/vault.jpg), additional gameplay captures and [measurements](docs/benchmark.json).

See [development report](DEVELOPMENT_REPORT.md) and [license manifest](ASSET_LICENSES.md).