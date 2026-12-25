# Version checkpoints and rollback

Owner-approved delivery policy (2026-12-25). Every coherent verified change must be committed to GitHub on existing `master` without routine push approval. This index is the durable stage-to-version map and fallback when tag/release tools are unavailable. Git commits are immutable recovery points; GitHub releases are not necessary for rollback.

## Version index

| Version | Exact recovery commit | Scope and verification | Outstanding acceptance |
| --- | --- | --- | --- |
| stage-24-baseline | [65afb5567d9f0abfca752a7418beeca377e7cb73](https://github.com/GlitchedPhoenix38/money-heist/commit/65afb5567d9f0abfca752a7418beeca377e7cb73) | Last bounded Stages 1–24 integration handoff; runtime last changed at b781a599253cb20a01b2c5c33c44519a376d8ae7. Ten deterministic suites, production build, packaging and bounded functional/browser evidence recorded in PROJECT_STATUS.md. | Physical devices/GPU, human campaign and beta, audio-policy and publisher/release acceptance remain open. No full release claim. |

Stage 25–50 versions are not implemented or tagged yet. No GitHub tag/release is claimed for the baseline: the currently available GitHub connector supports commits and branch updates, not creating tags/releases. The linked full SHA is already a permanent, reachable Git recovery point.

## Checkpoint rules

- Commit and push every meaningful verified slice (including docs-only changes) promptly; do not wait for the whole stage, daily usage reset or permission to push. Direct GitHub commits are acceptable when the terminal cannot authenticate; verify intended contents, parent and remote head. Keep master deployable. Do not push broken production runtime; isolate incomplete work in safe, inactive/test-only changes or describe it precisely in a handoff instead.
- When a numbered stage reaches a coherent tested milestone, assign an immutable name such as `stage-25`, `stage-26`, ..., `stage-50`. For partial milestones use `stage-25.1` or clearly labeled baseline markers; distinguish implementation checkpoints from unresolved acceptance. Add the exact full verified implementation SHA and actual validation/limitations to this index in a subsequent docs-only checkpoint if necessary. Never invent a self-referential commit SHA.
- When supported and safe, create the matching Git tag pointing at the exact verified implementation commit, verify it remotely, and record it here. The owner authorizes these recovery tags and version-checkpoint GitHub releases (prerelease/clearly labeled development checkpoint where appropriate) without separate permission. Prefer tags and the index; a public game release, upload, publisher submission, or manual deployment is not implied. Do not move or delete existing tags or publish binaries without applicable authorization. If tag creation is unavailable, retain the SHA here immediately and carry on.
- If usage/context limits approach, stop opening new changes, verify and push safe work, update PROJECT_STATUS.md/HANDOFF.md with exact results, unfinished changes, last remote SHA and next action. Save small checkpoints throughout; a hard cutoff may occur without warning, so do not depend on detecting remaining allowance. Never claim an unverified push; if remote write access fails, record the exact blocker and preserve safe work as possible.
- Never force-push, reset remote master, rewrite history, overwrite concurrent changes or create a new branch without explicit authorization.

## Restore an earlier stage on request

Example: the owner dislikes Stages 34–45 and wants Stage 33. Find the recorded `stage-33` checkpoint (not a real version yet). Restore its tracked game code, assets, dependencies, tests and configuration as a **new forward rollback commit** on master. Keep newer history and preserve the current governance files, version index and handoff; document the rollback in PROJECT_STATUS.md, HANDOFF.md and ROADMAP.md, including the pre-rollback full SHA, selected target SHA and affected stages. If the target is partial, explain its limitations rather than calling it a finished stage.

Before changing anything, fetch and verify master, make sure the target is a real reachable commit, record the current head as a recovery checkpoint, and review differences. Restore the targeted tree locally (or assemble the equivalent GitHub tree), retain current workflow rules and historical evidence, run affected regression/build/package checks and review the staged diff. Respect concurrent changes; push forward only after validation. Master-linked Vercel may automatically deploy the restored version. The rollback itself is performed only on an explicit owner request; ordinary checkpoint pushes do not require approval.

Browser saves are separate from Git. A code rollback does not itself rewind localStorage, and newer saves may contain data an older build cannot understand. Preserve saves, verify compatibility and backup/export where supported before a rollback that risks data loss; never silently clear or downgrade player records. If safe compatibility cannot be established, document the blocker and avoid destructive actions.
