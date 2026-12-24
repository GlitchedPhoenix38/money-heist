# The Grand Heist — AI session handoff (2026-12-25)

## CURRENT RESUME POINT — final bounded cloud checkpoint

Start from the **actual latest remote master**, not any historical commit below. The last production change is `b781a599253cb20a01b2c5c33c44519a376d8ae7`; parent of the final multi-drone/test/docs checkpoint is `99b239f1c9c598a6807d4180d77fd191eba6ce8e`. Both Normal and Hard three-drone survival runs pass (8,580/8,730, final HP 115/40, 16.7889/23.4667 seconds, category persisted after reload). All previous bounded evidence in this session remains in PROJECT_STATUS.md. No pending unverified production patch.

Current production build, ten deterministic suites, 12 packaging cases, nested production smoke and actual local cross-origin packaged iframe smoke passed. Candidate 2,707,297 bytes SHA256 `70deb2f9e15b17cfa963a0151f4d9330420efe2287d9cbdc9f2da80a0c44ae13`. Later commits test/docs only. Original asset files, audio and dependency lock unchanged. No tag, release or deployment.

**Exact next acceptance steps (deferred, hardware or owner inputs required):**

1. On a real accelerated PC, fresh checkout of verified master and locked `npm ci` if needed. Confirm Chrome/Edge hardware acceleration/GPU renderer; run `npm run dev` and `node tests/frame-profile.js` with `PROFILE_HEADED=1`, without `PROFILE_SW`; follow docs/stage5/README.md for comparable resolution, quality, cold/warm samples and low-end hardware. Inspect traces, then fix only measured bottlenecks. No software FPS equivalence.
2. Real public controls and fully rendered normal/reduced-motion story runs including both operations, all difficulties, optional paths/retry/save, onboarding, long sessions, crew/crowds, dynamic new districts, training/survival at other counts and relay. `node tests/gameplay-browser.js mission` / `echo` without `PROFILE_LOGIC_ONLY` or `PROFILE_SW` are reproducible browser diagnostics (Echo prerequisite unlock fixture, synthetic relative input still documented); supplement actual human unseeded campaign from fresh profile. Review prior unresolved visual/extended suites and defects at current source; no claim that automated aim represents human balance.
3. Physical iOS/Android/tablet landscape, portrait recovery, multitouch/safe-area and mixed input plus real Chrome/Edge/Firefox/Safari where supported; verify settings/accessibility, native OS focus/fullscreen, audio mute/levels and approved listening policy. Collect beta feedback. Fix reproducible issues only; do not invent broader campaign/progression scope or replace artwork.
4. After the owner chooses a publisher and gives SDK permission, verify current requirements, actual upload/host/HTTPS/storage policy with approval. No platform SDK/release/deploy now. Build/candidate checks after relevant code changes: `npm run test:regression`, `npm run build`, `python tools/package.py`, `python tests/package-regression.py`, `node tests/stage5-production-smoke.js`, `node tests/candidate-iframe-browser.js`. Finish actual release acceptance before explicitly approved deployment.

Real GPU, devices, other browser engines, human beta, audio policy and publisher/release approval were unavailable; bounded software work is not certification. All entries below are chronological historical checkpoints, not competing instructions to restart. The shared playbook is read-only. Owner's established verified non-force master checkpoint authorization remains; never rewrite or overwrite concurrent work.

## Latest session: Stages 23/24 local candidate iframe passed

Parent `4f81d747a936a0def9d551dd529f4ff5a0b2b71d`. Actual extracted ZIP, `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/candidate-iframe-browser.js` PASS distinct loopback origin/port (same site), nested sandboxed iframe, actual unlocked/locked pointer states, public lifecycle/mission skip/checkpoint and parent reload/Continue, no errors or external requests. Rendered software Chromium, no QA or draw suppression. No portal SDK, HTTPS, deployment or real-device certification. Current archive hash unchanged from Stage 22. All completed bounded work documented in PROJECT_STATUS.md; multi-drone Foundry diagnostic next if feasible, then real hardware/cross-browser/alpha/beta/publisher/release acceptance remain blocked.

## Latest session: Stage 18 Normal and Hard survival clears

At parent `2a40573a6c50f9a9a6b2ce7fbe5b0a5d8bc1dc9d`, `CHROME_PATH=/tmp/chromium PROFILE_SW=1 CHALLENGE_DIFFICULTY=1 node tests/challenge-run-browser.js survival` and `CHALLENGE_DIFFICULTY=2` both PASS: 1,410 points each, full 115/100 HP, 4.8222/4.0778 active seconds, persisted category after reload. Three genuine one-Scout waves per difficulty; fresh profiles, actual hits, synthetic public view/button events and draw suppression after real asset load. No forced result, no runtime change. All difficulties have bounded one-drone survival evidence. Multi-drone, human balance and full visual/hardware acceptance remain.

## Latest session: Stage 18 complete functional Meridian relay

At parent `b781a599253cb20a01b2c5c33c44519a376d8ae7`, `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/challenge-run-browser.js relay` PASS all five inspections from original spawn, 88.2 s displayed, persisted best after reload and unchanged field notes. Actual public input and synthetic relative view through public handler, no placements/record/time manipulation, draws/portraits suppressed after real asset load. Supersedes earlier partial route. Test-only checkpoint, no changed production assets. Local candidate iframe run continues independently. Broader difficulty and real hardware/visual testing remain.

## Latest session: Stage 22 fullscreen setting correction

At parent `924b424ff40542d3e85e6200061f2827681c2d62`, reproduced stale fullscreen checkbox when native fullscreen exits, then fixed via live fullscreen-change synchronization. Desktop/landscape accessibility fixture, ten regressions, build, actual packager/corruption checks, nested-path rendered production smoke PASS. Candidate hash `70deb2f9e15b17cfa963a0151f4d9330420efe2287d9cbdc9f2da80a0c44ae13`. No other gameplay/save/audio/asset changes. Remaining Stage 18 relay rerun and Stage 23 cross-origin local iframe check are independent; first iframe attempt reached checkpoint write but hit software cap during reload, not a completed test. No real-device/beta/publisher/release acceptance. See PROJECT_STATUS.md.

## Latest session: Stage 21 continuous Lantern Echo victory

At parent `99fda9e1a0a656109d2642f29205e285e22c5faa`, actual game `CHROME_PATH=/tmp/chromium PROFILE_SW=1 PROFILE_LOGIC_ONLY=1 PROFILE_WIDTH=480 PROFILE_HEIGHT=320 node tests/gameplay-browser.js echo` PASS: 10/10 required, 2/2 optional, 5,635/S, actual combat, finale, best after reload, checkpoint removed and Dawn best unchanged. Fresh profile has valid prior Dawn best-score unlock fixture only. No Echo placements or state overrides; real asset load then draw/portrait suppression and synthetic view/pulse. Both operations therefore have continuous Easy functional victories, not full visual/hardware acceptance. Next: Stage 22 fullscreen checkbox state correction (reproduced native exit leaves checkbox checked), then remaining relay and candidate iframe as feasible.

## Latest session: Stage 21 continuous Crimson Dawn victory

At parent `ed17e7701b1f84d320dbf4cdf32e36690985fdcf`, actual game `CHROME_PATH=/tmp/chromium PROFILE_SW=1 PROFILE_LOGIC_ONLY=1 PROFILE_WIDTH=480 PROFILE_HEIGHT=320 node tests/gameplay-browser.js mission` PASS: 12/12 required, 2/2 optional, 8,935 points/S, actual Echo combat and finale, checkpoint reload and saved best after completion, no browser errors. No placement/state overrides; real asset load then world/portrait draw suppression and synthetic public relative mouse/pulse to avoid headless recenter. Not full rendered/hardware acceptance. First attempt timed out walking past ingots; corrected test navigation. Next continuous Lantern Echo and remaining relay where feasible; all hardware/device/audio-policy/portal/release gates remain. See PROJECT_STATUS.md.

## Latest session: Stage 24 candidate integrity (no release)

Actual Stage 19 production build is unchanged. Packager now checks relative module/style entrypoints and literal Vite lazy/static chunk references; `python tests/package-regression.py` passes valid build and eleven failure cases preserving previous candidate; actual package unchanged hash and both notices match installed libraries. Asset origin manifest updated. Stage 21 functional campaign result is recorded above. No release, deployment or publisher work. See PROJECT_STATUS.md.

## Latest session: Stage 19 bounded landscape touch checkpoint

Parent `b400b312054b6a6844a8e08470d89b37d9617306`. Fixed unavailable Vale touch action; mission combat now exposes existing Focus and Radio while preserving training controls and held movement across escort eligibility changes. Real touch module regression and actual mobile-emulated `CREW_LOGIC_ONLY=1 CREW_TOUCH=1 node tests/crew-browser.js combat|echo|escort` pass (separate commands; actual touch/CDP, legitimate save placements and draw suppression after load). Ten regressions, build, package and rendered nested production smoke pass. Real devices/graphics still pending. Stage 20 GPU profiling deferred; Stage 21 functional public campaign run is next, then release preparation without deployment. See PROJECT_STATUS.md.

## Latest session: Stage 18 public-input functional challenge verification

At parent `08f7d0df3ce2efddf8e6f3a19a68380a645514e3`, `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/challenge-run-browser.js survival` PASS: actual three-wave Easy one-drone survival clear, 1,335 points, 145 HP, 3.1111 simulated seconds, persisted category after reload. Real combat and records; synthetic public mouse-button/relative view events avoid a diagnosed headless recentering issue, no forced victory or state changes. Continuous `relay` attempt achieved 3/5 inspections and atrium arrival, external cap before finish. Adjusted next route to far side of atrium rings; acceptance still open. Test-only checkpoint, no new production changes. Stage 19 touch mode and multitouch controls next; real hardware/mobile/visual/portal/release acceptance deferred. See PROJECT_STATUS.md.

## Latest session: Stages 16/17 bounded UI/keyboard and audio lifecycle checkpoint

Stage 10's verified checkpoint is `cd9165ddb22d3a79e79c4fcfc0033b9489ab2198` (connector atomic non-force push; local Git credentials unavailable for pushing, read/fetch works with provided CA, verified remote tree matches local test tree). Stage 16 fixed graphics/menu rebuild focus loss, mission puzzle keyboard/modal navigation/labels and short-screen caption/puzzle readability. New real DOM/CSS accessibility test and existing dossier/records UI tests pass at desktop and landscape emulation; actual mission input Prism solution passes in render-suppressed functional browser fixture. Ten regressions, build, package and rendered nested production smoke pass; UI screenshots inspected. See PROJECT_STATUS.md for scope. Stage 17 native AudioContext/mixer, mute, public Pause/Resume/settings and synthetic blur plus standalone events passed in muted functional Chromium with world rendering suppressed. No audio modifications or listening/halal compliance claim. Next Stage 18 public challenge runs and other independent cloud checks; never redesign audio or deploy. Hardware/device/full visual gates remain open.

## Latest session: Stage 10 bounded crew checkpoint verified

Current parent at start: `3b92e183d154a460bf0540d864327ad1bdaa18d8`. Terminal checkout now works with `git -c http.sslCAInfo="$CODEX_PROXY_CERT" clone ...`; `npm ci` succeeds. Temporary Chromium 158 from isolated npm install of @sparticuz/chromium at /tmp/chromium, not a project dependency. Stage 10 fixed reproducible non-escort follow in Lantern Echo; follow now requires explicit active escort objective. Crew DOM test integrated into ten-suite regression, all pass; build, 12-entry package and rendered nested production smoke pass.

`CHROME_PATH=/tmp/chromium PROFILE_SW=1 CREW_LOGIC_ONLY=1 node tests/crew-browser.js echo|escort|puzzle` (run each separately) all PASS. Real game loop, actual Rapier, public keyboard/menu controls and engine-generated placement saves; subsequent draw submissions/portrait readback suppressed in functional fixture. Confirmed hold/follow, cutoff, H cooldown, restart/retry, puzzle restriction and unrelated saves. Full WebGL scenario exceeded software time limit, not an acceptance pass. Exact results in PROJECT_STATUS.md. Next Stage 16 keyboard/focus and mission puzzle accessibility; then Stage 17 lifecycle (no audio redesign), Stage 18 and other independent cloud tasks. Do not repeat verified work. Owner's autonomous master-push authorization remains in force; no deployment/portal SDK/release or hardware claims.

The handoff entries below are historical.

## Newer session: Stage 10 partial fixture progress (2026-12-25)

The owner authorized cloud-compatible Stage 10–24 work and direct verified checkpoints on `master` without routine confirmation. The preceding handoff remains historical; do not treat its instruction to wait for owner approval as current. The session began at remote `af5f94186bff4085ab07d8de498c50056e9b614e`.

- `src/missions/hud.js` now clears radio/crew follow cues on mission HUD toggle and safely ignores absent radio speakers (`8f39d55`). Added `tests/crew-radio-regression.js` (`7bbff8e`) as a fixture for cue/cooldown/reset/mission isolation and subtitles. No game design, save, audio, asset or dependencies altered.
- In-memory JavaScript fixture simulations against retrieved actual source **passed**: HUD assertions (minimal DOM/Vector3 stub), crowd Vale hold/follow/entrance/direct reset (mock renderer/collision), and V/H key handler plus radio under synthetic key events. **No full npm/browser, actual public-control V/H playthrough, package build, hardware, restart/retry or persistent save acceptance was performed.** Local git cannot reach GitHub and no project node_modules or GitHub Actions workflows were available. Do not call Stage 10 completed.
- **First action for next session:** fetch remote `master` and obtain full checkout with npm access, run `npm ci`, then `node tests/crew-radio-regression.js` and `npm run test:regression`; add/run real Chromium public keyboard V/H and reset/retry and save-isolation checks at legitimate objective-boundary fixtures. If any code changes, do production build/package/smoke. Correct reproducible defects and document real evidence before marking verified. Preserve constraints; continue other feasible checkpoints while blocking hardware/portal/release tasks. See the newest PROJECT_STATUS section.

Owner paused development and requested transfer. No new stage was begun. The tested source/test baseline and parent of the documentation-only handoff commit is `a1f6bcb70c3e625eb63c6f7d4d73a19145182287` on master. Fetch the actual current master before editing, including the final documentation commit; do not blindly reset it to the parent. The initial working tree was clean. No unfinished runtime patch needs recovery.

## Checkpoints delivered after the previous handoff

| Commit | Verified bounded checkpoint |
| --- | --- |
| `5bcb06b3344c4d94945ba829d21c076daafe6f27` | Lantern Echo print proof, tram puzzle and encounter retry fixtures |
| `97212925ae74e69f7f7d49e211790d4f09a0de60` | Both cinematic directors, normal/reduced motion and skips (test only) |
| `fc70fea7ad43db8544f06fd51e9ee44532f634cb` | Stage 12 Aster Court, House of Hours and two optional free-exploration lore prompts |
| `ad52a629282ed6c22cdfeb5f3f47bb7bb81e2e05` | Stage 12 Dawnwater Walk, reflection basin, Glassleaf Pavilion and two optional lore prompts |
| `a1f6bcb70c3e625eb63c6f7d4d73a19145182287` | Stage 12 continuous static-world connectivity from original spawn, without teleport |

Previous Stage 11 reusable catalog/runtime and Stage 13 Lantern Echo implementation are already committed and their recorded cloud verification is finished. Both world districts have targeted rendered software-browser evidence and collision/inspection regression. No changes to legacy save schema or existing artwork files; four distant skyline towers moved to make room for the two districts. Do not duplicate the world expansion or operation framework.

## Verification and recovery

- The handoff reran all nine deterministic regression scripts, production build, local ZIP validation, world-connectivity, cinematic director and nested-path production smoke tests successfully at the exact source/test baseline. Exact numbers, commands and earlier evidence are in [PROJECT_STATUS.md](PROJECT_STATUS.md).
- To reproduce: use locked `npm ci` if needed; `npm run test:regression`; `npm run build`; `python tools/package.py`. Historical `npm test` is a single play script, not the regression suite. Use installed Chrome or an explicitly configured executable. Previous cloud used Chromium 158, `CHROME_PATH=/tmp/chromium PROFILE_SW=1`; that temporary binary is not part of the repo and may not exist in a fresh session. Do not add project dependencies just to provision a browser. `dist`, local QA captures and candidate ZIP are ignored, not distributed or released. Rebuild locally; do not fetch an unverified archive.
- The static-world test uses real builders, Rapier and the player at 90 Hz without rendering, crowds or combat. It passed 32 grounded waypoints, 14,253 ticks, about 415 virtual metres; six actual inspections (two old rooms, four new lore), unchanged field-note count (0) and return to spawn. Targeted WebGL street/hall/garden/pavilion fixture tests used software Chromium at Low 800×500; game captures inspected; no real GPU acceptance. Existing Aster evidence is at its gameplay commit, Dawnwater evidence at its gameplay commit; final deterministic tests include both.
- Director test uses synthetic time, actual authored definitions and DOM, not real-time rendered play. Lantern Echo objective-boundary fixtures verify six modes, including finish, but not actual end-to-end traversal/combat. Initial Echo retry text assertion and tram pause/pointer transition failed; corrected harness and final reruns passed.
- Outstanding earlier failures: mission-state hit the software process cap; extended exploration fixed-time jump assertion failed; extended training timed out waiting for first opponent clear. Later public-input mission traversal got 2/12 and timed out on walk to Prism; tour timed out approaching closed doors. These are unresolved software runs, not identified production defects or passes. Training input/recharge/restart and checkpoint/combat simulation tests passed separately. Actual full current-story victory with ordinary traversal/combat is not established.
- Known visual/acceptance limitations: low-resolution aliasing, Wren sometimes obscures plaque, close street camera crops Wren, earlier foot drift/clipping and frame hitches; skyline simplified. Hardware tests (including real frame profiling, high graphics tiers and dynamic world traversal), real mobile/cross-browser, long sessions, alpha/beta acceptance, publisher choice, SDK and final release all pending. Sound policy unconfirmed; no audio redesign approved. There is no knowingly broken new production patch to stash. See [ROADMAP.md](ROADMAP.md) for every stage's remaining scope.

## Recommended next task (not started)

After the owner authorizes continuation, verify Stage 10's existing crew escort and radio with focused public input plus legitimate checkpoint fixtures, rather than adding new abilities. Read the current crew scripts/main input and existing field/late-stage tests first. Use real V/H actions, check Vale hold/follow before entrance, entrance cutoff, reset on restart/retry, radio cooldown/blocked modes, and no unrelated objective/save changes. Start with small targeted scenarios and state-based waits; record any software limitation accurately. Fix only a reproducible narrowly scoped defect; pass relevant regressions and if runtime changes, build/package and production smoke. Preserve all existing artwork, gameplay, settings and backwards-compatible saves. Recommend GPT-6.2 Sol High for the debugging/integration work, subject to actual owner selection.

## Continuation prompt to copy into the next AI session

```text
Continue development of The Grand Heist from the handoff; do not restart.

Game repository: https://github.com/GlitchedPhoenix38/money-heist
Shared AI Project Playbook: https://github.com/GlitchedPhoenix38/ai-project-playbook
Branch: master
Last tested source/test baseline: a1f6bcb70c3e625eb63c6f7d4d73a19145182287
The following documentation-only handoff commit is on master. Verify the actual latest remote head and read the handoff before editing.

Read AGENTS.md, PROJECT_STATUS.md (especially Resume here), ROADMAP.md, GAME_DESIGN.md, HANDOFF.md, and the shared playbook. Use GPT-6.2 Sol High if selected. Follow my confirmed existing Stage 10–24 cloud-only autonomous authorization and AGENTS.md; no routine approvals within authorized scope. Do not begin unrelated major work.

Stages 11/13 bounded cloud implementation and verification and Stage 12's two-district expansion and static connectivity are finished. Stage 15 director contract verified. Do not reimplement or duplicate completed work. Hardware testing is pending by my decision. Start with the recommended Stage 10 crew verification checkpoint in HANDOFF.md: inspect existing tests, verify hold/follow/cutoff/reset and radio handling, save isolation using real public controls and legitimate fixtures. Fix only reproduced defects and preserve previous behavior. Test and inspect as appropriate; record real failures and limitations. Do not claim full traversal, combat, hardware, mobile, alpha, beta or release acceptance from fixtures.

Preserve all features, original artwork, settings and backward-compatible saves. Never modify the shared playbook. No paid services, unauthorized audio changes, publisher SDK, deployment or release. Recheck master before each checkpoint, commit/push only verified changes using a non-force fast-forward, and never overwrite concurrent changes. Update PROJECT_STATUS.md, ROADMAP.md as appropriate, and relevant handoff notes after each meaningful checkpoint with exact tests and next action. Report meaningful progress. If a blocker or usage limit arises, stop at a safe recoverable checkpoint with a complete handover. Do not claim unperformed tests.
```
