# The Grand Heist | Current status

**25 December 2026 · master · H02 baseline traces**

- **Implemented** — [H01 campaign boundary](docs/H01.md) and [H02 opt-in local diagnostics](docs/perf/README.md). The new bank campaign is still disabled. Existing missions, saves and physics are unchanged in H02.
**Verified H02 implementation** — [e37f8df14f298ab6527c86eb169c96494131f1f9](https://github.com/GlitchedPhoenix38/money-heist/commit/e37f8df14f298ab6527c86eb169c96494131f1f9), tag `heist-h02`. The following index commit also clarifies the step distribution.

- **Recovery** — pre-H02 master `638d08bbe605a5c31bda82272669d4f970e022ce`. See [version history](VERSION_HISTORY.md). No PR or manual deployment.
- **Checks** — Vite build, 72 regression scripts, 16 package cases, 20 diagnostics-off route round trips and a ten-minute automated production mission trace passed. Compact panel cleared tutorial at 680×410. SwiftShader recorded 459 one-second-or-longer gaps in 472 mission intervals. No physical GPU conclusion. See [raw evidence](docs/perf/h02-swiftshader.json).
- **Open** — the legacy result routing, below-fold actions and best-write failure remain scheduled for H03–05. Verify small viewport, fullscreen and touch reports on hardware. Trace the physical GPU stalls and check timing in H11. Neither hardware performance nor the whole campaign has been accepted. Audio policy remains undecided.
- **Next** — [H03 story and result resolver](HEIST_STAGE_ROADMAP.md) is proposed. No further stage underway. See [continuation prompt](UNIVERSAL_CONTINUE_PROMPT.md) and [QA matrix](HEIST_QA_MATRIX.md).

[Historical status through Stage 72](docs/history/PROJECT_STATUS_STAGE72.md) · [Campaign bible](HEIST_CAMPAIGN_BIBLE.md)
