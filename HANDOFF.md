# Session handoff | The Grand Heist

**Stop point** — H01 on existing master. The owner asked to continue development from P1. Work was bounded to the first stage. See [status](PROJECT_STATUS.md), [stage evidence](docs/H01.md) and [version history](VERSION_HISTORY.md). Verify current master and any local work before editing. A documentation-only index can follow a named implementation checkpoint.

**Verified H01 checkpoint** — [f059983a38cba3ddd5b927bf9f4ce4af870418e1](https://github.com/GlitchedPhoenix38/money-heist/commit/f059983a38cba3ddd5b927bf9f4ce4af870418e1), tag [heist-h01](https://github.com/GlitchedPhoenix38/money-heist/tree/heist-h01). The subsequent index changes documentation only.

## What changed

The document shell in `src/main.js` registers the existing Meridian game with `src/game/modes.js`. `src/game/legacy.js` now owns legacy initialization and simulation. Menu transitions remain within this world. `story` is disabled, while the original Play story action still leads into Meridian. The stage includes teardown and cancellation guards, `tests/modes.js` in the regression chain and a standalone public-route check in `tests/modes-browser.js`. No live campaign replacement, bank assets or migrations. Preserve the [33-key inventory](docs/H01.md).

## Exact next proposal

H02 · Baseline traces. Recommend GPT-6 / Medium for bounded instrumentation and test work. Start at `src/game/legacy.js` for the real frame body, `src/main.js` for boot milestones and `src/rendering/performance-report.js` for opt-in counters. Extend `tests/browser-performance.js` with an ordinary route through first control, mission, pause and return. Separate active and wall time, input delay, simulation debt, rendering, long tasks and memory. Keep diagnostics bounded and local. Recheck the benchmark overlay at 680×410, where it obscured tutorial text in H01. Save traces and the hardware log template under `docs/perf/`. Record missing devices, including the reported RTX laptop, instead of estimating their FPS from software rendering.

## Open work

The [baseline audit](HEIST_MASTER_PLAN.md) and [QA ledger](HEIST_QA_MATRIX.md) refer to b266df7. Use H03–05 for the Home Continue split, missing result action and unsafe best write. Keep the existing timestep until H11 testing. Physical phones, actual browser cache behavior, sustained GPU work, full playthrough and audio policy remain open. Do not deploy or submit a release.

[Next-session prompt](UNIVERSAL_CONTINUE_PROMPT.md) · [Archived handoffs through Stage 72](docs/history/HANDOFF_STAGE72.md)
