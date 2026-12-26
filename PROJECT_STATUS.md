# The Grand Heist | Current status

**26 December 2026 · master · H04 durable saves**

- **Implemented** — [H01 campaign boundary](docs/H01.md), [H02 diagnostics](docs/perf/README.md), [H03 resolver](docs/H03.md), [H04 save journal and protected replay](docs/H04.md). Meridian completion now journals before scoring, verifies history/rewards and clears only after acknowledgment. Recover interrupted writes on reload. Replay checkpoints separate. The new bank campaign is disabled; its revisioned IndexedDB logical-state contract is tested in fixtures.
- **Verified H04 implementation** — [e17e3848b9eccd5af29a9c196455ab07f7cc4b1c](https://github.com/GlitchedPhoenix38/money-heist/commit/e17e3848b9eccd5af29a9c196455ab07f7cc4b1c); immutable commit recovery marker (tag tool unavailable).
- **Recovery** — pre-H04 master `7a5f0b11649d381e5b5d0f90a231bfd6b2cca2d1`. See [version history](VERSION_HISTORY.md). No new branch, PR or manual deployment.
- **Checks** — 74 regression scripts, 12 pre/post-write failure injections plus replay/dropped-write tests, real IndexedDB concurrency/abort/previous-generation/import/export, seeded touch quota-failure warning and reload, build and 16 package cases passed. Final nested-path production smoke and both H03 seeded touch routing regressions passed. [Evidence and limits](docs/H04.md).
- **Open** — H05 result forward action and below-fold controls; H06–08 physical fullscreen/touch; H11 physical GPU and timing attribution. Legacy localStorage byte guards reduce but cannot eliminate simultaneous multi-tab races; IDB new-story slot uses transactional revisions. Physical force-close/full campaign acceptance and audio policy pending.
- **Next** — H05 result and resume UI in the [roadmap](HEIST_STAGE_ROADMAP.md). No further stage underway. Read [handoff](HANDOFF.md) and [continuation prompt](UNIVERSAL_CONTINUE_PROMPT.md).

[Historical status through Stage 72](docs/history/PROJECT_STATUS_STAGE72.md) · [Campaign bible](HEIST_CAMPAIGN_BIBLE.md)
