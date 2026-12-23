# Project status — The Grand Heist

- **Last reviewed:** 2026-12-23. Stage 5 (foundation upgrade) **in progress**; Stage 4 remains the latest completed recorded gameplay milestone. The owner confirmed the regression/profiling task and authorized one verified checkpoint on master (no branch/deployment).
- **Git:** master; Stage 4 gameplay `87cd926732c7fe3c930191ab76235e6fafebb887`; Stage 5 checkpoint 1 `512c0a31c0d55ff94e598533791e476463592e6a`. This status travels in checkpoint 2; use Git to find its exact SHA. The shared AI playbook was read and not changed.
- **Working baseline:** Meridian exploration, Lantern crew and Prism, Foundry drone training with three fictional energy devices, Crimson Dawn with three difficulties, 12 required and two optional objectives, cinematics, local checkpoints, results and replay. Preserve original assets, controls, saves and relative-path hosting.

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

- **Next task (not started; owner must confirm model/effort):** hardware-accelerated browser verification and targeted frame-hitch fix if reproduced. Recommended GPT-6.2 Sol, Medium for running/reporting the existing suites; escalate to High only for confirmed cross-system shader/driver debugging. On current master follow [Stage 5 instructions](docs/stage5/README.md), inspect `tests/frame-profile.js` output and run existing full exploration/training/mission and production suites unchanged. Use Chrome performance tracing and compare cold vs warm entries using identical quality/viewport/GPU before changing shader warmup or rendering.
- **Completion gate:** complete full hardware exploration/training/Crimson Dawn regressions and resolve or transparently document outstanding foundation issues before marking Stage 5 complete. Stage 6 graphics overhaul and later milestones are proposals in [ROADMAP.md](ROADMAP.md), not approved implementations. Audio policy, mobile and release platform decisions remain open; see [GAME_DESIGN.md](GAME_DESIGN.md).
- **Authorization:** checkpoint 2 remote write is authorized. Future remote writes/branches/deployments need applicable owner approval. Playbook remains read-only.

Update this file after every meaningful task and before usage/context limits. Record next action, model/effort confirmation, tests, blockers, branch and checkpoint details. Verify Git state.
