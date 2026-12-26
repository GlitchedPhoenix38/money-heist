# The Grand Heist | Current status

**26 December 2026 · master · H05.1 Meridian results**

- **Implemented** — [H01 campaign boundary](docs/H01.md), [H02 diagnostics](docs/perf/README.md), [H03 resolver](docs/H03.md), [H04 save journal and protected replay](docs/H04.md). Meridian completion now journals before scoring, verifies history/rewards and clears only after acknowledgment. Recover interrupted writes on reload. Replay checkpoints separate. The new bank campaign is disabled; its revisioned IndexedDB logical-state contract is tested in fixtures.
- **Verified H04 implementation** — [e17e3848b9eccd5af29a9c196455ab07f7cc4b1c](https://github.com/GlitchedPhoenix38/money-heist/commit/e17e3848b9eccd5af29a9c196455ab07f7cc4b1c); immutable commit recovery marker (tag tool unavailable).
- **Recovery** — pre-H04 master `7a5f0b11649d381e5b5d0f90a231bfd6b2cca2d1`. See [version history](VERSION_HISTORY.md). No new branch, PR or manual deployment.
- **Checks** — 74 regression scripts, 12 pre/post-write failure injections plus replay/dropped-write tests, real IndexedDB concurrency/abort/previous-generation/import/export, seeded touch quota-failure warning and reload, build and 16 package cases passed. Final nested-path production smoke and both H03 seeded touch routing regressions passed. [Evidence and limits](docs/H04.md).
- **H05.1** — [3d5e236b79d1f402004a962c9fa03f40d0303f80](https://github.com/GlitchedPhoenix38/money-heist/commit/3d5e236b79d1f402004a962c9fa03f40d0303f80). A durable standalone or replay win offers focused Continue story. The completed campaign opens its recorded epilogue. Replay and Main menu precede the expandable score recap. Continuous play still bridges directly into the next chapter. See [handoff](HANDOFF.md) for verification.
- **Next** — H05.2: make Home checkpoint resume, dossier starts and pause retry/restart explicitly select story, standalone or replay with the shared resolver. Restore a discoverable epilogue entry from Home after reload. Then complete H05 manual acceptance.
- **Open acceptance** — hardware and full human routes, legacy cross-tab races, H06–08 mobile controls, H11 timing and audio policy remain open.

[Historical status through Stage 72](docs/history/PROJECT_STATUS_STAGE72.md) · [Campaign bible](HEIST_CAMPAIGN_BIBLE.md)
