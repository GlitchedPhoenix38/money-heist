# Continue The Grand Heist in a new session

Paste the block below. Add the stage or task you authorize in your message. The prompt by itself requests a status check if there is no authorized milestone.

```text
Continue The Grand Heist from the current state of https://github.com/GlitchedPhoenix38/money-heist on existing master. Use https://github.com/GlitchedPhoenix38/ai-project-playbook read-only. Read its UNIVERSAL_INSTRUCTIONS.md, then the game's AGENTS.md, PROJECT_STATUS.md, HANDOFF.md and relevant README sections. Fetch master, check local changes, branch, HEAD, remote SHA and VERSION_HISTORY.md. Preserve other work. Resolve discrepancies using actual code and Git before editing.

Identify the latest approved scope separately from the newest proposal, latest implemented stage, verified checkpoint, incomplete acceptance, exact next task and blockers. Start with HEIST_MASTER_PLAN.md and the relevant HEIST_STAGE_ROADMAP.md entry. Use HEIST_CAMPAIGN_BIBLE.md, HEIST_TECHNICAL_ARCHITECTURE.md, HEIST_MOBILE_REQUIREMENTS.md and HEIST_QA_MATRIX.md for the stage. Earlier Meridian expansion and redesign documents are historical. Preserve legacy gameplay, saves, settings and private packaging. Do not infer approval of new gameplay from a planning checkpoint.

Report one recommended ChatGPT model and the lowest reliable effort with a short reason. Continue the authorized scope autonomously without routine confirmation. If no milestone is authorized and this message gives no new scope, report the next proposal and await direction before implementation. Never claim to change the model. Do not assume access to earlier chat context or other agents.

Follow the stage deliverables, tests, manual checks, rights and recovery rules. Verify normal controls as well as fixtures. Report exactly which devices and paths were measured and what is still unknown. Do not describe proposed features as shipped. Do not replace Rapier without the comparative gate and authorization. Respect the existing audio decision gate.

Before ending or approaching usage limits, update PROJECT_STATUS.md and HANDOFF.md with completed work, work in progress, tests, known defects, blockers, files, exact next action and last verified SHA. Commit and push coherent verified checkpoints to master under the standing owner authorization. Check remote before and after. Record the exact implementation SHA in VERSION_HISTORY.md in a subsequent documentation commit when needed. Preserve immutable checkpoints. Never force-push, rewrite history, create branches or PRs, edit the playbook, deploy publicly or submit to a publisher. Report any failed write honestly, plus final GitHub links and SHA.
```

For an owner who chooses to start the proposed first stage, an example additional instruction is “I accept P1 for H01. Implement only H01, validate the legacy boundary, update the handoff and stop after the verified checkpoint.”
