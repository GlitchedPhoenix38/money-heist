# Session handoff | The Grand Heist

**Stop point** — P1 documentation on existing master, no PR or active implementation. Owner requested planning only. [Status](PROJECT_STATUS.md) identifies the runtime and [version history](VERSION_HISTORY.md) the verified recovery points. Resolve current tip with `git fetch origin master`, `git status -sb`, `git rev-parse HEAD` and `git ls-remote origin refs/heads/master`. A later index commit may follow the last named milestone.

**Last verified plan** — [6152dcb8f5b618c9d537ae10321a60baeaa211b0](https://github.com/GlitchedPhoenix38/money-heist/commit/6152dcb8f5b618c9d537ae10321a60baeaa211b0), tag `heist-plan-p1`. The 15-file diff contains only Markdown. The stage, chapter, link and archival checks passed. This follow-up indexes the plan and leaves the runtime unchanged.

## First action after scope approval

Read [H01](HEIST_STAGE_ROADMAP.md), [architecture](HEIST_TECHNICAL_ARCHITECTURE.md) and [QA](HEIST_QA_MATRIX.md). Recommend GPT-6 / High for H01 because it isolates ownership of the running world and save access. Inventory all storage keys and write a regression recording legacy boot and disposal before extracting the smallest possible mode factory from `src/main.js` into proposed `src/game/modes.js` and `src/game/legacy.js`. Add `tests/modes.js`. Keep the new route disabled. Prove one active world, no new menu item and unchanged saves. Defer result changes to H03–05 and follow the roadmap for subsequent scope.

## Findings to carry forward

- At b266df7 the regression chain, Vite build and package tests passed. Chromium touch and desktop smoke tests used real loading and suppressed subsequent repeated draws. The seeded Home Continue route ended with no forward button, while Continue story advanced. Read `src/ui/menu.js`, `src/missions/mission.js` and `src/missions/story-flow.js` before editing.
- `src/missions/campaign.js` can clear a checkpoint after a failed best write. Preserve legacy records and reproduce the injected error before H04. No user saves were used.
- The 75-second tutorial run was real software WebGL and very slow. Physical stalls, touch comfort and fullscreen constraints remain open. Start with `src/rendering/view.js`, `src/ui/touch.js` and [mobile specification](HEIST_MOBILE_REQUIREMENTS.md). Rapier stays in place. Check the 90/60 timing discrepancy in H11 before any backend decision.
- Confirm the audio constraint before sound redesign. No publication or manual deployment. No gameplay work pending within the completed planning request.

[Reusable next-session prompt](UNIVERSAL_CONTINUE_PROMPT.md) · [Archived handoffs through Stage 72](docs/history/HANDOFF_STAGE72.md)
