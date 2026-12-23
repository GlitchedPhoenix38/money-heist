# Project status — The Grand Heist

- **Last reviewed:** 2026-12-23. Stage 5 (foundation upgrade) **in progress**; Stage 4 remains the latest completed recorded gameplay milestone. The owner confirmed the Stage 5 baseline/focused fixes task and authorized a single checkpoint on existing master, without deployment.
- **Git baseline:** master, Stage 4 gameplay `87cd926732c7fe3c930191ab76235e6fafebb887`; pre-Stage-5 documentation/workflow head `ccdc0745ecded292fbc30ecc0ae5c3f9402f5b99`. This file travels in the Stage 5 checkpoint commit; use Git to find its exact SHA and compare against the baseline. No other branch, tag, PR or deployment is part of this checkpoint. Shared playbook reviewed at `cb590857504509c1736f3486efbcca271b2b72d8`; unchanged.
- **Working baseline:** Meridian exploration; NPCs, Lantern crew and Prism; Foundry drone training with three fictional energy devices; Operation Crimson Dawn with three difficulty levels, 12 required and two optional objectives, cinematics, checkpoints, results and replay. Original GLBs and asset manifest preserved.

## Stage 5 — checkpoint 1

### Completed and verified

- Fresh checkout, `npm ci --no-audit --no-fund`, and `npm run build` succeeded on the Stage 4 baseline; build succeeded again after fixes.
- Reproduced dialogue camera clipping using real Rapier colliders: the forced minimum camera distance could move it past a wall at close range. Camera now respects zero-distance clearance; normal follow camera behavior is unchanged.
- Reproduced acceptance of a version-1 checkpoint with an out-of-range equipment slot. Hardened load validation for equipment, difficulty, ammo, health, timing, score and objective/crew structure; valid v1 format and personal best remain intact. Invalid checkpoints are not offered by Continue; no migration or deletion of valid saves.
- Added `node tests/foundation.js`: passes invalid save rejection, real recorded Stage 4 checkpoint compatibility, in-memory fallback when storage is disabled, best score retention, and real Rapier dialogue clearance, walking, jump/landing, crouch and wall collision. The original menu was rendered and visually inspected in headless Chromium 158 (SwiftShader/WebGL2). Added `tests/foundation-browser.js` (run with the dev server and installed Chrome). Its equivalent run using the available headless Chromium 158/SwiftShader binary at 640×440 passed public exploration walk/crouch/pause/menu, Foundry training start/device selection/shoulder swap/restart, Crimson Dawn launch/cinematic skips/Continue, and rejection of a deliberately corrupted checkpoint after reload. No page or console errors.
- No new gameplay content, assets, package dependencies or publishing SDKs. Historical reports/captures retained.

### Verification gaps

- The original `tests/play.js` browser suite reached exploration but did not complete: screenshot timeout at 1280×720 on software-rendered Chromium. A smaller 640×440 smoke run initially hit the same screenshot timeout, then passed after removing the screenshot step. Full existing training/mission suites and end-to-end mission completion have not been re-run successfully in this environment. Functional checks are not a claim of end-to-end browser or performance validation.
- Historical Stage 4 evidence: recorded production Chrome iframe mission completion on Normal (10,710 points; 12/12 required; 2/2 optional), retry/failure tests, and a 2,207,257-byte ZIP containing root index.html. See [development report](DEVELOPMENT_REPORT.md) and [measurements](docs/stage4/production.json). Historical evidence only; the old ZIP is not an available tracked artifact.
- Remaining limitations: foot sliding/clipping, simplified skyline, bloom and frame hitches; one short mission; text/synthesized dialogue. Long sessions, lower-end hardware, other browsers, real mobile play, live HTTPS and publisher acceptance not verified. Publisher SDKs not implemented.

## Resume here

- **Next task (not started; owner must confirm model/effort):** complete Stage 5 browser regression and frame-hitch diagnosis. Recommended GPT-6.2 Sol, High effort (cross-system rendering/physics and input debugging); use the equivalent capable model if unavailable. Begin with a standard installed hardware-accelerated Chrome on the current master, `npm ci`, `node tests/foundation.js`, `npm run dev`, then `node tests/foundation-browser.js`, `node tests/play.js`, `node tests/training.js`, `node tests/mission-state.js`, and applicable production tests from AGENTS.md. Reproduce and profile actual hitches before changing code. Do not repeat the initial workflow setup or Stage 5 checkpoint fixes.
- **Completion gate:** finish exploration/training/Crimson Dawn regressions and resolve or transparently document remaining foundation issues before marking Stage 5 complete. Stage 6 graphics overhaul and later milestones are proposals in [ROADMAP.md](ROADMAP.md), not approved implementations. Decisions on audio policy, mobile and release platforms are still open; see [GAME_DESIGN.md](GAME_DESIGN.md).
- **Authorization:** the Stage 5 checkpoint 1 remote write is authorized. Future remote writes/branches/deployments require applicable owner approval; playbook remains read-only.

Update this file after every meaningful task and before usage/context limits. Record the exact next action, model/effort recommendation and confirmation status, tests, blockers, branch and checkpoint details. Verify Git state rather than assuming a push occurred.
