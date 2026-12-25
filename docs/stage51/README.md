# Stage 51 — PixelFX visual direction and verification

**Source:** [PixelFX at pinned revision 5294518](https://github.com/patch-gg/pixelfx/tree/5294518ce7c72e48b6100a744596e0acf57f2826), MIT, license/notices retained. Selective import only; no Patch font, publishing CLI, character replacements, SDK or external service. See [asset manifest](../../ASSET_LICENSES.md).

## Direction

The existing 3D game remains the focal subject. The cinematic cover/reveal is a dark geometric lattice with antique gold edges, evocative of the archive's art. It opens at the start of an authored shot and closes at its end, without modifying the shot duration, camera path or subtitle. Skip remains instantaneous. Feedback for earned objectives uses a compact gold ring and stars below the existing readable text; ordinary notices remain still. No screen shake or fullscreen white flash added. No new audio.

Medium and High use one bounded 320×180 Canvas2D movie layer and one lazily allocated 112×108 objective reward layer. Frame samples are bounded near 15 per second; the surfaces are reused and hide/clear when idle, skipped, reset or paused by the existing lifecycle. Reduced-motion suppresses overlays and moving camera; Low uses the existing simple fade. Letterbox and reward labels remain readable at short heights; preserve diamond aspect in portrait/ultrawide. Actual simulation and progress are unchanged.

## Evidence

- 49 deterministic suites passed, including 130 natural/260 skip film paths, deterministic rendered buffer coverage and reward cleanup. Final visual fallback refinement reran PixelFX suite.
- Vite 6.4.6 production build, 157 modules; 13 package integrity cases including missing PixelFX notice.
- Real headless Chromium Canvas2D test, 1280×720, 844×390, 390×844: actual cut and reward pixels, no pointer interception, idle/reduced-motion/skip/expiry, no console errors; visually reviewed screenshots in presentation fixture and refined typography, aspect and reward placement. Not a rendered 3D campaign or hardware benchmark.
- Development candidate: 2,767,345 bytes, 13 files, SHA256 `070a7c271d05efbc658b20530343f11017c2c9494683f47e3e41d64c844e9209`. Existing Stage 50 checkpoint remains unchanged and recoverable.

Run `npm run test:regression`, `npm run build`, `python tools/package.py`, `python tests/package-regression.py`. Optional actual DOM/Canvas2D presentation fixture: `CHROME_PATH=/path/to/chromium node tests/pixelfx-browser.js`. The fixture captures a neutral background, not a game screenshot.

Real accelerated desktop and physical mobile playthroughs, portal checks, distribution rights and audio policy remain required. No manual deployment, publishing, rights certification or human acceptance claimed.
