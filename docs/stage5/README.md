# Stage 5 checkpoint 2 diagnostics

## Reproduce locally

From the project root on a machine with installed Chrome and GPU acceleration:

```
npm ci
node tests/foundation.js
node tests/stage5-regression.js
npm run build
npm run dev
```

In a second terminal (Windows PowerShell):

```powershell
$env:PROFILE_HEADED = '1'
node tests/frame-profile.js
node tests/foundation-browser.js
node tests/play.js
node tests/training.js
node tests/mission-state.js
```

Run the production checks from the root after building: `node tests/stage5-production-smoke.js`, `node tests/publish.js`, `node tests/arena-publish.js`, `node tests/dawn.js --quick`, then `node tests/dawn.js`. Keep the unmodified historical captures and compare newly collected measurements with the same GPU, graphics quality, viewport and Chrome configuration.

The profiler measures frame callback gaps, synchronous render-call duration (including driver waiting), player/physics and crowd-call duration, draw counts and program-count changes. Physics is included in player time; these columns are not additive. `PROFILE_HEADED=1` runs a visible browser. `PROFILE_WIDTH`, `PROFILE_HEIGHT`, `PROFILE_MS` are optional. For a different installed Chromium executable use `CHROME_PATH`; `PROFILE_SW=1` explicitly enables SwiftShader for software-only diagnostics. There is no production QA instrumentation.

The later `tests/gameplay-browser.js` modes (`tour`, `training`, `mission`) and `tests/mission-checkpoint-browser.js` modes (`finale`, `retry`, `timeout`) start their own dev servers, so run them individually without the managed dev server if preferred. The first uses real movement/button inputs and synthetic relative view alignment; the second uses engine-generated checkpoint/defeat fixtures. See [current results](../../PROJECT_STATUS.md); neither the fixture tests nor partial software walks replace complete hardware playthroughs. Preserve historical reports when recording new measurements.

## Software-rendered evidence

[Raw sample](frame-profile-sw.json) is Chromium 158.0.8127.0, SwiftShader, 640×440 viewport, Low quality, effective canvas 416×286. It is **not** comparable to Stage 4's RTX 4050 measurements.

- Exploration-entry sample recorded a 6,176.7 ms frame callback gap, 5,186.4 ms inside the render call and 16 additional shader programs (19 to 35). Player/physics and crowd calls were below 8 ms in that sample. The correlation suggests shader creation/driver work is a useful first profiling target; it does not prove that compilation alone caused the entire gap.
- Subsequent exploration sample showed 2,160–2,268.6 ms callback gaps despite 8.3–12.2 ms synchronous render calls and no new shader programs. Training also showed extreme gaps. Browser/driver scheduling and software rendering dominate the observed environment; synchronous function durations do not measure all GPU/compositor work.
- Only one exploration-entry frame and two steady exploration frames were sampled. Treat these results as a diagnostic signal, not representative percentiles, FPS or a hardware performance regression. Historical Stage 4 hitches on the RTX 4050 remain unresolved.
- Do not change camera/input/physics timing or lower graphics quality to conceal these gaps. On hardware, compare cold/warm entry and run Chrome performance tracing around the recorded shader changes before deciding on a targeted warm-up or shader-variant fix.

## Extended fallback suite attempts

Temporary copies of the legacy development suites substituted the software Chromium executable, 800×500 viewport, skipped screenshots (previous compositor timeout), extended explicit waits threefold and were bounded to 70 seconds each. No legacy assertions were removed and neither the original source nor historical evidence was overwritten. Mission-state did not complete before the cap; play reached crouch and failed its fixed-time jump-height assertion; training started Normal and aimed/fired (five rounds spent, zero score) but timed out waiting for the first opponent to clear. No browser console errors were reported by play/training before those failures. The software/viewport/input timing variables prevent attributing these failures conclusively; rerun the unmodified suites on hardware.

The new small production smoke passed on the built artifact under a nested local HTTP path at 640×440 in SwiftShader. Public exploration, mission start/cinematic skip/Continue, absence of QA and absence of external requests/errors were checked; it does not complete the entire mission or test iframe behavior.
