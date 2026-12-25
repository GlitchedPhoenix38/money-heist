# The Grand Heist | Current status

**25 December 2026 · master · H01 campaign boundary**

- **Scope** — the owner's request to continue development followed the [P1 plan](HEIST_MASTER_PLAN.md). H01 is the first implementation checkpoint. The existing Meridian campaign remains playable. The future bank campaign is disabled. No new menu entry, save format, controls or physics engine.
- **Implemented** — [H01](docs/H01.md) adds the registry, legacy adapter, single frame scheduler, lifetime cleanup and 33-key storage inventory. The old one-shot pagehide listener skipped cleanup after a simulated cached return. Final exit now releases ownership once, even after a cached return.
- **Verified implementation** — [f059983a38cba3ddd5b927bf9f4ce4af870418e1](https://github.com/GlitchedPhoenix38/money-heist/commit/f059983a38cba3ddd5b927bf9f4ce4af870418e1), tag [heist-h01](https://github.com/GlitchedPhoenix38/money-heist/tree/heist-h01). The following documentation commit indexes the milestone.
- **Recovery** — pre-stage master [6765842d25009788a5bcdfb772d48361b8acef41](https://github.com/GlitchedPhoenix38/money-heist/commit/6765842d25009788a5bcdfb772d48361b8acef41). See [version history](VERSION_HISTORY.md) and [handoff](HANDOFF.md). No PR, manual deployment or publisher submission.
- **Checks** — 72 regression scripts, Vite build and 16 package cases passed. Chromium passed the route loop, simulated cache lifecycle, emulated touch tutorial and nested production keyboard smoke. See [test limits](docs/H01.md). The optional benchmark panel overlapped the 680×410 tutorial.
- **Open** — the legacy result routing, below-fold actions and best-write failure remain scheduled for H03–05. Verify small viewport, fullscreen and touch reports on hardware. Trace the physical GPU stalls and check timing in H11. Neither hardware performance nor the whole campaign has been accepted. Audio policy remains undecided.
- **Next** — [H02 baseline traces](HEIST_STAGE_ROADMAP.md) is proposed. No further stage underway. See [continuation prompt](UNIVERSAL_CONTINUE_PROMPT.md) and [QA matrix](HEIST_QA_MATRIX.md).

[Historical status through Stage 72](docs/history/PROJECT_STATUS_STAGE72.md) · [Campaign bible](HEIST_CAMPAIGN_BIBLE.md)
