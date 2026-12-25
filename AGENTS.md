# AI development instructions — The Grand Heist

## Campaign planning and scope
- Read the current [status](PROJECT_STATUS.md) and [handoff](HANDOFF.md) before resuming. [P1](HEIST_MASTER_PLAN.md) is the new planning reference. [H01–H44](HEIST_STAGE_ROADMAP.md) are proposals until explicitly authorized. The latest implemented runtime at planning time was Stage 72. Never infer a gameplay rewrite from the planning request.
- Keep the legacy Meridian route, original records, exploration and training accessible. New story content must follow the [original campaign and rights gate](HEIST_CAMPAIGN_BIBLE.md). Historical expansion and redesign files describe legacy work only.
- Use the [QA matrix](HEIST_QA_MATRIX.md) for evidence and [continuation prompt](UNIVERSAL_CONTINUE_PROMPT.md) for a future session. Log verified implementation and pending acceptance separately. Use heist-hNN IDs for the new track and preserve old checkpoints.

## Start here
- Read the shared [Universal Instructions](https://github.com/GlitchedPhoenix38/ai-project-playbook/blob/main/UNIVERSAL_INSTRUCTIONS.md) and [Project Status](PROJECT_STATUS.md), then relevant sections of [README](README.md). Use the playbook's [continue](https://github.com/GlitchedPhoenix38/ai-project-playbook/blob/main/prompts/02-continue-project.md) and [handoff](https://github.com/GlitchedPhoenix38/ai-project-playbook/blob/main/prompts/03-handoff.md) prompts as needed.
- The playbook is read-only while working on this game. Keep game-specific work in GlitchedPhoenix38/money-heist.
- Inspect current Git state before editing; code and actual Git state take precedence over stale notes. Do not assume a new stage is approved. When the owner supplies both repository links and asks to continue, use PROJECT_STATUS.md to resume the exact active milestone; if no milestone is active, identify the next proposed stage and confirm scope before major implementation. Do not restart the project or ask the owner to repeat recorded context.
- Read [Game Design](GAME_DESIGN.md) for the established identity and open decisions; [Roadmap](ROADMAP.md) separates recorded stages from proposed work. Read [Development Report](DEVELOPMENT_REPORT.md) and archived stage reports only as relevant.

## Mandatory model and effort checkpoint (owner preference)

- Before implementing any new task, milestone, or materially different phase, inspect only enough context to classify the work. Then tell the owner which AI model and effort setting to select, with a one-sentence reason and the task being started. Recommend the lowest reliable effort for the work, not automatically the highest setting.
- Use the actual model choices available in the owner's interface; if uncertain, ask which choices are available or state the closest capability/effort category. Prefer a fast capable model with low/light effort for simple documentation or mechanical edits, medium/standard for ordinary coding and tests, and high/deep for difficult debugging, architecture, performance, or consequential changes. Reserve the strongest model and highest effort for exceptional complexity that warrants the extra usage.
- Present one recommended model and effort (plus a fallback only if useful). Owner instruction (2026-12-25): recommendations are informational; when asked to continue autonomously, do not pause or request a model selection or routine approval. Do not claim to switch models or effort yourself; the owner controls that setting.
- On completion, perform the necessary tests and update PROJECT_STATUS.md and the authorized Git checkpoint before moving to the next task. Recommend the model and effort again for the next task and continue automatically during an authorized autonomous session; otherwise follow the current request. Small necessary substeps within an already approved task do not require repeated confirmations; pause if its scope or complexity changes materially.
- This checkpoint is a project-specific exception to the shared playbook's usual autonomous routine-decision guidance. It is intended to reduce wasted model usage while preserving quality. It does not require a separate approval for every minor implementation choice within the confirmed task.

## Git and delivery
- Owner standing authorization (2026-12-25): commit and push every meaningful verified change to existing master, or make an equivalent verified commit directly through GitHub. Never ask for routine push permission; do not wait until the session ends. Verify current remote head before updating and verify synchronization afterward. No new branches, unrelated merges/PRs, protection changes or manual deployment without authorization. This rule supersedes older per-push approval instructions.
- Follow [VERSION_HISTORY.md](VERSION_HISTORY.md): record exact recoverable stage commit SHAs, create immutable milestone tags when supported, and optionally use clearly labeled GitHub development checkpoint releases under the owner's standing authorization. No separate permission needed for these recovery markers. Do not imply final game publication. Never force-push, rewrite history, move tags or overwrite concurrent changes. Restore an older stage only on owner request, by a new forward rollback commit, preserving history and saves.
- If daily usage, context or session limits approach, stop starting new work, verify/push safe changes and update the handoff immediately; a hard cutoff may have no warning, so checkpoint frequently. Never push knowingly broken runtime merely to save progress. If remote tools fail, record the exact blocker and do not claim a push.
- Do not touch the shared playbook, add paid API services, or introduce publisher SDKs without authorization. Keep secrets out of source and reports. Do not add unattended automation unless requested.
- Protect previously working exploration, training, Crimson Dawn, local saves, graphics/accessibility options and packaging. No broad rewrite just to implement a small feature.

## Technical orientation
- Three.js + Rapier; vanilla JS ES modules, Vite, desktop WebGL 2. Blender Python tools export original GLB assets.
- src/main.js coordinates lifecycle and simulation; src/missions contains mission state, definition, puzzles, HUD and cinematic director; src/training owns reusable drone combat; src/environment, src/rendering, src/physics, src/player, src/camera, src/cast, src/interactions, src/ui and src/audio contain the corresponding systems.
- src/platform/index.js is a standalone lifecycle boundary, not an implemented publisher SDK. Keep production assets self-contained and relative-path hosting working.
- Preserve versioned local checkpoints and best scores; any intentional schema change needs compatibility/fallback tests. Maintain clear separation between test-only QA hooks and production.

## Run and verify
- Fresh checkout: install locked dependencies with `npm ci`. Windows: Play Game.bat starts/reuses the local server; Stop Game.bat stops it; Build Game.bat builds dist and packages it when Python is available. Alternatively use `npm run dev` and `npm run build`. The managed dev server uses loopback port 5197.
- `npm test` runs tests/play.js only, not the full suite. Use installed Chrome and Playwright Core.
- Against the running dev server as applicable: `node tests/play.js`, `node tests/options.js`, `node tests/living.js`, `node tests/walk.js`, `node tests/training.js`, `node tests/mission-state.js`.
- After a build, as applicable: `node tests/publish.js`, `node tests/arena-publish.js`, `node tests/dawn.js` (optional --quick tests cinematic skips).
- Baseline or regression-test affected modes; inspect console/network errors, actual rendered output and controls. Test ordinary public controls as well as development fixtures when relevant. Reports/captures may be refreshed by tests; review changes and retain unrelated historical evidence.
- For visual work, read the shared [visual design](https://github.com/GlitchedPhoenix38/ai-project-playbook/blob/main/skills/visual-design/SKILL.md) and, when applicable, [cinematic motion](https://github.com/GlitchedPhoenix38/ai-project-playbook/blob/main/skills/cinematic-motion/SKILL.md) guides before implementation. Use project-original assets; inspect rendered results, not just code.
- Current game contains synthesized musical cues. Confirm whether non-musical halal audio is a requirement for this game before redesigning audio; do not silently assume compliance. See GAME_DESIGN.md.
- Keep context compact: inspect only relevant files after initial review, use appropriate effort, and avoid repeated summaries. Report exact checks and limitations.

## Handoff
Before a session ends or daily usage/context limits approach, stop starting new changes, preserve a coherent verified GitHub checkpoint without routine permission, and update PROJECT_STATUS.md and HANDOFF.md with current milestone, completed work, next concrete action, blockers, tests and actual branch/commit/PR details. Link to durable docs instead of duplicating them. If no implementation or push occurred, state that. Preserve drafts as drafts; only the owner can approve a new major direction.
