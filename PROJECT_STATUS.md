# The Grand Heist | Current status

**26 December 2026 · master · H03 story and result resolver**

- **Implemented** — [H01 campaign boundary](docs/H01.md), [H02 opt-in local diagnostics](docs/perf/README.md), [H03 graph, session and legacy target resolver](docs/H03.md). New bank campaign remains disabled. H03 corrects earlier eligible story gaps and defines explicit story/standalone/replay targets and once-only completion. Existing v1 schema, save writers and visible UI unchanged.
- **Verified H03 implementation** — [0e017d687264d202c4ed65bec5c700f89eddd115](https://github.com/GlitchedPhoenix38/money-heist/commit/0e017d687264d202c4ed65bec5c700f89eddd115); immutable commit recovery marker (tag tool unavailable).
- **Recovery** — pre-H03 master `6f8cbcec640185f607a80d3825af51632af1d25d`. Exact recovery commits in [version history](VERSION_HISTORY.md). No new branch, PR or manual deployment.
- **Checks** — 73 regression scripts (36 legacy operation/difficulty combinations; 19 invalid graph cases; 18 inert session paths), Vite production build and 16 package cases passed. Production nested-route smoke passed. 20 legacy mode round trips, both real seeded touch seal routes and selected replay passed with post-boot redraw suppression; no physical-device or full rendered acceptance. [H03 evidence](docs/H03.md).
- **Open** — unsafe best-write ordering/replay save protection (H04), missing result forward action/below-fold controls (H05), physical fullscreen/touch (H06–08), physical GPU and timing attribution (H11). [H02 evidence](docs/perf/README.md) is a software trace, not an RTX diagnosis. Audio policy undecided.
- **Next** — H04 durable saves in the [roadmap](HEIST_STAGE_ROADMAP.md). No further stage underway. Read [handoff](HANDOFF.md) and [continuation prompt](UNIVERSAL_CONTINUE_PROMPT.md).

[Historical status through Stage 72](docs/history/PROJECT_STATUS_STAGE72.md) · [Campaign bible](HEIST_CAMPAIGN_BIBLE.md)
