# The Grand Heist — story campaign expansion workflow (Stages 25–50)

**Direction approved: 2026-12-25.** Stages 25.1–25.3 ordered phase contract, cinematic lifecycle and bounded choice foundation are implemented and deterministically verified; Stages 26.1–26.2 original roster exploration handoff implemented and functionally verified; Stage 26.3a role insights and 26.3b temporary authored scope delivered; Stage 27 bounded safehouse and Stage 28 branching dialogue and Stage 29 civilian dialogue and Stage 30 coordinator link and Stage 31 echo trails and Stage 32 rewards/loadouts and Stage 33 lattice puzzle and Stage 34 action remix and Stage 35a choice UI and Stage 35b third operation delivered; Stage 36 bounded fourth operation delivered; Stage 37 bounded fifth operation delivered; Stage 38 bounded sixth operation delivered; Stage 39 bounded seventh operation delivered; Stage 40 bounded eighth operation and distinct venue delivered; Stage 41 bounded ninth operation delivered; Stage 42 bounded tenth operation delivered; Stage 43 bounded eleventh operation delivered; Stage 44 bounded twelfth operation delivered; Stage 45 archive and replay outcomes delivered; Stage 46 bounded cinematic polish delivered; Stage 47 structural performance delivered; Stage 48 bounded campaign integration delivered; Stage 49 bounded publishing readiness delivered; Stage 50 development candidate consolidated; release acceptance open. Stage 25/26 rendered acceptance remains pending. No new mission content or other new stages implemented. The established Stage 1–24 game and its two interconnected operations remain the baseline; their outstanding acceptance gates are retained in ROADMAP.md and HANDOFF.md.

## Target experience

Build an original, single-player cinematic heist adventure: crew life and preparation, playable character perspectives, fictional multi-phase operations, dialogue decisions, outside coordination, environmental puzzles, exploration, suspense, stylized stealth/action and lasting consequences. Aim for a minimum of twelve substantial story operations (the existing two plus ten new ones), rather than short interchangeable objectives. Campaign length is a design target to validate through playtesting, not a promised playtime.

Keep Meridian, the Lantern crew (Wren, Vale, Lumen, Rook, Sable), the sunrise/archive narrative and the established artwork. Develop their own motivations, disagreements and relationships. Use original locations, characters, dialogue, cinematic compositions and assets, not a reproduction of a television series or another game. Fictional institutions and invented devices, abstract tension and conversation mechanics, civilian safety and de-escalation matter; avoid realistic instructions for committing crimes or controlling people. Combat remains stylized fictional energy devices/drone encounters. Do not replace the existing training, free exploration, missions or records.

Each major operation should have an authored setup, preparation choice, distinctive playable situation, escalating complication, meaningful decisions and consequences, resolution and debrief. A mission need not contain every mechanic; vary pacing and objectives. Decisions must affect gameplay or subsequent dialogue, not just produce different text. Design sensible failure/retry and alternative outcomes; do not permanently strand a save.

**No voiceover for now.** Use text dialogue, radio captions, speaker names/portraits, readable timing, history and skip/reduced-motion controls. Keep dialogue IDs and presentation separate from optional future audio; do not generate or introduce speech, music, audio redesign, new audio dependencies or services. Preserve current audio/settings as-is; audio policy remains a separate approval gate.

## Implementation sequence

Stage 25 bounded implementation is delivered (25.1–25.3); rendered/public-control acceptance remains pending. Stage 26 bounded implementation is delivered (26.1–26.3b); Stage 27 bounded implementation delivered; Stages 28–34 bounded implementation delivered; Stage 35 bounded third-operation implementation delivered; Stage 36 bounded fourth operation delivered; Stage 37 bounded fifth operation delivered; Stage 38 bounded sixth operation delivered; Stage 39 bounded seventh operation delivered; Stage 40 bounded eighth operation and distinct venue delivered; Stage 41 bounded ninth operation delivered; Stage 42 bounded tenth operation delivered; Stage 43 bounded eleventh operation delivered; Stage 44 bounded twelfth operation delivered; Stage 45 archive and replay outcomes delivered; Stage 46 bounded cinematic polish delivered; Stage 47 structural performance delivered; Stage 48 bounded campaign integration delivered; Stage 49 bounded publishing readiness delivered; Stage 50 development candidate consolidated; release acceptance open. Later rows are planned. Dependencies refer to stage numbers; earlier acceptance issues remain independent unless a change touches them. Each stage is complete only when its scope and applicable acceptance checks are documented; fixture success alone is not full gameplay acceptance.

| Stage | Scope and deliverable | Depends on | Acceptance gate |
| --- | --- | --- | --- |
| 25 | Multi-phase mission architecture: extend existing catalog/runtime, objective transitions, checkpoint contracts, encounter/cinematic hooks and bounded branching state. Prove using existing operations first. | 11, 13 | Both existing stories retain behavior, stable IDs, v1 saves, retry/restart/replay and isolation; new contract tests and public-control smoke. |
| 26 | Playable crew and contextual character switching; authored safe switch opportunities, distinct fictional abilities and character-specific UI. | 25 | Control/camera/collision transfer, keyboard/touch, invalid switch feedback, ability reset and save/retry; existing Vale escort works. |
| 27 | Interactive Lantern safehouse, optional conversations, preparation choices, crew briefing and mission launch/return. | 25, 26 | Prepare, launch, return, replay without duplicate rewards or losing saves; accessible optional interactions. |
| 28 | Branching dialogue and durable story consequences, relationship flags, choices and readable conversation history. | 25, 27 | Distinct reachable outcomes and later callbacks; malformed/old save defaults; pause/skip/retry consistency. |
| 29 | Scripted civilian encounters, abstract tension, negotiation dialogue and rescue/protection outcomes in fictional emergencies. | 28 | Clear choices and feedback; de-escalation and nonviolent branches, safe resolution, no real-world tactical simulation. |
| 30 | Original outside Coordinator role, contextual textual radio and crew perspective updates. | 25, 28 | Appropriate triggers, radio cooldown, unavailable modes, restart/retry, mission isolation and no audio change. |
| 31 | Expand fictional stealth/suspicion, alternative exploration routes, optional clues and recoverable detection. | 25, 26 | Distinct routes with readable state, detection/recovery, AI/collision and touch parity. |
| 32 | Campaign rewards, mission-specific loot tokens, equipment loadouts and progression; no monetization. | 25, 27, 28 | Earn/spend/unlock only through legitimate game outcomes; no double rewards on reload/replay; legacy records retained. |
| 33 | Original logic puzzles using invented devices, clue deduction, environmental observations and crew collaboration. | 25, 26 | Solvable from in-game clues, accessibility/hints, checkpoint resets, no real security bypass instruction. |
| 34 | Advanced fictional drone combat, authored dynamic complications, varied action pacing and role interplay. | 26, 28, 31, 32 | Fair win/failure/retry and stable encounters across representative difficulty, no training regressions. |
| 35 | Operation 03: Silent Vault — underground civic archive, original fictional bank setting, moral choices and logic. First full vertical slice. | 25–34 | Complete preparation-to-debrief journey, distinct choices/outcomes, retry and old-story compatibility. |
| 36 | Operation 04: Phantom Express — moving tram/train adventure, shifting perspectives and time-sensitive fictional events. | 35 | Stable traversal/motion, alternative resolution, pause/checkpoint and cinematic continuity. |
| 37 | Operation 05: Masquerade — original luxury residence, social dialogue and environmental mysteries. | 35, 28, 31 | Meaningful conversation choices, optional clues, recoverable suspicion, nonviolent path. |
| 38 | Operation 06: Glass Empire — vertical civic tower, crew perspective interplay and fictional device puzzles. | 35, 26, 33 | Distinct vertical environment, camera/collision, role transitions, puzzle alternatives or hints. |
| 39 | Operation 07: Below Meridian — subterranean transit and forgotten archive, discovery and rescue. | 35, 31, 33 | Readable navigation and lighting, puzzle continuity, distinct resolution and safe return. |
| 40 | Operation 08: Broken Allegiance — industrial district, crew conflict and consequences. | 35, 28, 34 | Relationship flags change later events; reachable resolution on each authored branch. |
| 41 | Operation 09: Black Tide — coastal terminal, fictional environmental emergency and civilian protection. | 35, 29, 34 | Environmental hazards are readable and fair, alternative rescue/debrief outcomes. |
| 42 | Operation 10: Architect — original research complex, invented technology, multi-character logic. | 35, 26, 33 | Clues available in-game, clear feedback, recoverable puzzle and character state. |
| 43 | Operation 11: Eclipse — fictional high-security science facility, escalating drama and drone action. | 35, 28, 34 | Coherent multi-phase mission, consequence callbacks and representative difficulty/retry. |
| 44 | Operation 12: Final Heist — multi-district finale, crew arcs and accumulated choices. | 35–43 | Reachable conclusion from supported campaign states; resolution follows prior choices; no softlock. |
| 45 | Multiple endings, epilogues, mission replay and alternate outcome records. | 44 | Ending matrix, fresh campaign vs replay separation, old saves and persistence. |
| 46 | Cinematic and narrative polish: authored camera/animation, scene continuity, captions, transitions and accessibility. | 35–45 | Inspect rendered scenes; test skip, reduced motion, contrast, readability and input recovery. |
| 47 | Performance and loading: measure first, optimize scene/asset lifetime, memory, draw cost and startup. | 46 | Comparable before/after profiles on suitable hardware, budget and quality preservation. |
| 48 | Full campaign integration, accessibility, difficulty, real-device and browser acceptance. | 45–47 | Fresh unseeded 12-operation run, decision/ending and migration matrix, real desktop/mobile/hardware evidence and beta feedback. |
| 49 | Publishing readiness for selected web portals, standalone lifecycle and packaging; assess later desktop/mobile export separately. | 48 | Review current portal rules, dependency/license/security and embedding tests; SDK/publication only after explicit permission. |
| 50 | Release candidate consolidation, final acceptance, rollback and owner sign-off. | 49 | Repeat release-relevant tests, verify build artifact and exact commit, record open blockers; no release/tag/deploy without authorization. |

The operation names and locations are working design proposals, not shipped content. Existing operations remain Operation 01 Crimson Dawn and Operation 02 Lantern Echo. Missions 03–12 should be unlocked through coherent story progress, with prior saves retaining their existing access. Stage 35 validates the full gameplay loop before scaling content; adjust subsequent mission scope from that evidence rather than bulk-generating ten missions. Original assets should be authored/validated as each location is built. Aim for depth, variety and memorable consequences rather than repeated combat or filler.

## Per-stage workflow

1. Fetch actual master HEAD, verify clean state and read AGENTS.md, PROJECT_STATUS.md, HANDOFF.md and the relevant shared playbook instructions (read-only). Do not redo completed checkpoints.
2. Identify the active stage, exact first slice, dependencies and risks. Follow the repository model/effort checkpoint and any current explicit owner authorization. Use light effort for docs/mechanical edits, standard for routine code/tests, high for architecture/integration/difficult bugs. Do not launch unrelated work.
3. Inspect existing relevant code and tests. Define acceptance cases and implementation/change boundaries before modifying runtime. Reuse the existing mission framework, rendering, cast, training, UI, inputs, save and platform boundaries. Treat new save data as additive/versioned; keep previous keys and migration fixtures.
4. Implement a small coherent vertical slice; use original assets and text. Keep QA hooks out of production. Test focused deterministic cases and genuine public controls; test full paths and meaningful combinations, log limitations rather than passing fixtures off as gameplay.
5. At a meaningful integration checkpoint, run affected regression suites and, for production changes, the full `npm run test:regression`, `npm run build`, candidate packaging and appropriate production smoke. Use `python tools/package.py`, `python tests/package-regression.py`, `node tests/stage5-production-smoke.js` and `node tests/candidate-iframe-browser.js` when environment allows. Use installed Chrome and state-based waits; distinguish rendered gameplay, draw-suppressed functional runs, fixtures, emulation and real hardware. Docs-only changes need diff/link validation, not a redundant build.
6. Review the exact diff and save compatibility; record actual commands/results, affected modes, implementation status, remaining acceptance and next concrete action in PROJECT_STATUS.md/HANDOFF.md. Update this plan/ROADMAP.md and GAME_DESIGN.md when scope changes.
7. Recheck remote master, commit/push every verified coherent checkpoint without routine approval (direct GitHub commits also permitted). Verify remote commit and clean synchronization. Record exact stage SHAs and immutable recovery tags/checkpoint releases as supported in [VERSION_HISTORY.md](VERSION_HISTORY.md); no force-push or new branch. Respect the existing Vercel master-linked playtest; do not manually deploy, publish to portals, add paid services, SDKs or unattended automation without approval.
8. Advance to next meaningful unblocked slice according to owner authorization; defer genuine hardware/credential/approval blockers, preserve safe work and document exact continuation. When limits approach, immediately verify/push safe work and update the handoff; checkpoint frequently because hard cutoffs may give no warning. Never mark the whole stage accepted solely because bounded software checks passed.

## Completed bounded implementation checkpoint — 25.1

Suggested selection: **GPT-6.2 High** (or equivalent capable high-reasoning coding model), justified by mission lifecycle, compatibility, and cross-system state. Confirm readiness under AGENTS.md before implementing unless the owner expressly overrides that pause. The completed slice is recorded in PROJECT_STATUS.md; public browser smoke remains blocked.

- Inspect `src/missions/catalog.js`, `definitions.js`, `campaign.js`, `mission.js`, `director.js`, `dawn.js`, `lantern-echo.js`, the save lifecycle in `src/main.js`, and `tests/mission-framework-regression.js` / `tests/crew-radio-regression.js`; identify exact current lifecycle and storage contracts. Do not rewrite working missions or rerun historical checks without cause.
- Add an independently testable, backward-compatible phase/transition contract with explicit stable phase/objective IDs, transition conditions, checkpoint/debug boundaries, failure/retry/cancel and operation isolation. Keep legacy mission definitions and UI functioning, proving equivalence before adding story content. Start with a focused test and adapter only where needed; no new environment/artwork/voiceover/crew mechanic in 25.1.
- Verify existing operation selection/unlock, old and new checkpoints, retry/restart/replay and cross-mode save isolation; invalid transitions/malformed data recover. Follow test/build gates for relevant runtime changes. Log exact results and next slice before the next stage.
- Retain separately deferred Stage 1–24 real GPU/visual/human playthrough, mobile/browser, audio-policy, portal and release acceptance. Review the prior Vercel dependency audit finding (one critical, one moderate reported) using locked package evidence and targeted compatibility testing; do not assume exploitability or use forced auto-upgrades. Address reproducible material security issues before expanding or release.

## Completed bounded checkpoint — 25.2

The phase entry/exit lifecycle adapter uses 25.1 stable IDs, preserves numeric render indices and explicitly handles restore/retry/cancel; see PROJECT_STATUS.md for fixture, regression, build and package evidence. No branching or new operations yet. Real browser smoke remains blocked.

## Completed bounded checkpoint — 25.3

Implemented the opt-in required choice objective and conditional optional goals, with stable authored IDs/values and checkpoint/retry/replay/cancel lifetime. Synthetic non-shipped alternate outcomes scored 2,025 vs 900; both existing no-choice v1 missions stay intact. Cross-mission consequence persistence and dialogue UI remain Stage 28 work. Refer to PROJECT_STATUS.md for 13 regressions/build/package evidence; actual browser smoke remains blocked.

## Completed bounded checkpoint — 26.1

First safe-context playable Wren/Lumen handoff at the Lantern delivered: X or contextual Crew touch button, actual actor transfer and one controlled capsule, parked Wren, physical standing/line-of-sight/relay gating and reset to Wren before original mission/training. Real GLB actor/physics fixture and integration suite pass, rendered checks pending. No unique crew abilities or mission switching yet.

## Completed bounded checkpoint — 26.2

Expanded the safe transfer to Vale, Rook and Sable; nearest eligible crew receives a named HUD prompt, Wren remains the sole return target. All four original identities, repeated transfers, density and save isolation passed the real GLB/Rapier fixture. Rendered checks pending.

## Completed bounded checkpoint — 26.3a

Read-only role insights for field assignments via G / Role: Vale plan, Lumen floor, Rook distance, Sable preview. No reward or save mutation; relay and Wren legacy guidance remain unchanged. Fixture/build/package checks pass.

## Completed bounded checkpoint — 26.3b

Opt-in temporary noncombat role perspectives gated by authored objective and area; existing operations are Wren-only, alternate perspective cannot progress/save and returns to Wren before continuing. Synthetic scope and real actor ownership fixtures passed; rendered integration remains open.

## Completed bounded checkpoint — 27

Interactive Lantern safehouse via Home or B/Hub on the terrace, three session-only preparation focuses, existing mission selection and safe return. Existing crew dialogue and Prism remain. Model, regression, build and package checks pass; rendered navigation remains pending.

## Completed bounded checkpoint — 28

Original Lantern priority choice leads to a different Rook or Sable follow-up, final promise appears in subsequent briefing, readable history and validated separate story ledger preserve legacy saves. No current mission gameplay changes; rendered acceptance pending.

## Completed bounded checkpoint — 29

Original optional Inez and Kit free-exploration conversations: qualitative narrative states, consent-based choices, eight safe outcomes, cancel/replay and hub summary. No save or reward changes; rendered acceptance pending.

## Completed bounded checkpoint — 30

Original text-only outside archive liaison Neri, T/Link contextual read-only noncombat mission reports, safe cooldown and reset, separate from H and escort cues. No new audio or saves. Report/HUD fixtures, build and package checks pass; rendered acceptance pending.

## Completed bounded checkpoint — 31

Two alternate original public-art echo trails through real on-map inspections, temporary magical resonance and distinct optional clues, separate from journal/relay and saved progression. Fixture/build/package tests pass; rendered acceptance pending. No realistic security or guard-evasion mechanics.

## Completed bounded checkpoint — 32

One-time earned archive seals, validated separate ledger, retroactive legitimate best recovery and unlockable existing starting-slot preferences for fresh runs. No monetization, replay farming, score or checkpoint mutation. Regressions/build/archive pass; rendered acceptance pending.

## Completed bounded checkpoint — 33

Original Archive lattice, two uniquely solvable 3×3 symbol clue sets, optional hints, check/reset, safehouse and opt-in future mission challenge support. Existing Prism/rings and saves untouched. Regression/build/package evidence passes; rendered acceptance open.

## Completed bounded checkpoint — 34

Optional fictional Foundry Echo remix, three bounded phases with count variation and distinct optional resonance goals using existing events. Session-only results, ordinary records and combat behavior unchanged. Controller/game event, full regression/build/package checks pass; rendered acceptance pending.

## Completed bounded checkpoint — 35a

Actual authored mission choice modal, explicit labels and response lines, guarded lifecycle callbacks, choice-specific finale film mapping, and isolated validated choice save support. Existing operations unchanged. Controller fixture/build/package pass; rendered input pending.

## Completed bounded checkpoint — 35b

Third original operation Silent Vault: ten required objectives, Lantern crew scope, public/personal promise with distinct conditional clue, House of Hours lattice, fictional archive encounter and alternate finale. Existing locations/art reused, original operations and saves preserved. All difficulty/choice graph fixtures, director, build and archive tests pass; continuous rendered play pending.

## Next checkpoint — 36

Fourth original Phantom Express operation with bounded moving tram-memory experience, safe traversal/retry, fictional story and cinematics.

## Completed bounded checkpoint — 36a

Opt-in authored fictional memory tram with safe arrival checkpoint, cinematic motion, reduced-motion midpoint and disposal; 27 regression suites, production build and 12 package cases passed. No mission uses the contract yet. Rendered acceptance pending. Next: author Phantom Express in 36b.

## Completed bounded checkpoint — 36b

Fourth original operation Phantom Express: eleven required objectives, choice-specific clue and finale, fantasy tram film and safe on-foot arrival at existing Dawnwater Walk. 28 regression suites, six route branches, 42 natural/84 skip director cases, build and package pass; continuously rendered motion/route acceptance pending. Next Stage 37 Masquerade.

## Completed bounded checkpoint — 37a

Original Rose Court and Salon venue: west city entrance, walkable gallery-like residence, art and three inspection anchors. 29 regression suites, actual Rapier route fixture, build/package passed; complete rendered route pending. No fifth operation authored yet.

## Completed bounded checkpoint — 37b

Fifth operation Masquerade: fully nonviolent Rose Salon story, two dialogue decisions, recoverable misunderstanding, optional clue and distinct finale. 30 regressions, 12 difficulty/choice routes, cast/objective clearance, 52 natural/104 skip cinematics, build/package pass. Full rendered acceptance pending. Next Stage 38.

## Completed bounded checkpoint — 38a

Original Glass Empire court/tower, real stairs and bounded elevated gallery, floor-aware landmarks; 31 regressions including Rapier movement and camera clearance, build and package passed. Rendered play remains pending. No sixth mission yet.

## Completed bounded checkpoint — 38b

Sixth operation Glass Empire: real stairs and elevated crew scope, 11 required objectives, sky/city choice and clue, untimed lattice and descent/debrief. 32 regressions, six choice/difficulty routes, actual Rapier upper handoff/return, 62 natural/124 skip director cases and build/package pass. Rendered acceptance pending. Next Stage 39.

## Completed bounded checkpoint — 39a

Original Below Meridian public memory passage and forgotten archive, original carriage relief, three floor-aware landmarks and real Rapier ingress/return/camera checks. 33 regression suites, build/package pass; rendered acceptance pending. No seventh operation yet.

## Completed bounded checkpoint — 39b

Seventh operation Below Meridian: thirteen objectives, two fantasy puzzle types, traveler/artist choice and clue, fictional memory rescue, one-shot restoration film, underground checkpoints and distinct ending. 34 regressions, six difficulty/choice routes, 74 natural/148 skip director cases, build/package pass; rendered acceptance pending. Next Stage 40.

## Completed bounded checkpoint — 40a

Separate validated first-completion choice ledger, no replay overwrites, unknown-neutral legacy path, protected malformed/future records and read-only contingent dialogue. 35 regression suites, build and package pass. No eighth operation consumes it yet. Rendered acceptance pending.

## Completed bounded checkpoint — 40b

Eighth operation Broken Allegiance: 11 required objectives and crew disagreement, prior Masquerade choice or neutral unknown line, two choices and optional clue/finale, existing workshop and fictional gallery encounter. 36 regressions, six route variants, 86 natural/172 skip director cases, build/package passed. Distinct industrial venue remains Stage 40c; rendered acceptance pending.

## Completed bounded checkpoint — 40c

Original Copper Works industrial-art studio and courtyard, three inspection points, integrated Broken Allegiance without changing objective IDs or older checkpoint position. 37 regressions, Rapier traversal and legacy checkpoint, build/package passed. Rendered acceptance pending. Next Stage 41.

## Completed bounded checkpoint — 41a

Original Tide Terminal public waterfront, collision-backed enclosed decorative basin, quay path and three floor-aware inspections. 38 regressions, actual Rapier route/guard and build/package pass. No ninth mission yet; rendered acceptance pending.

## Completed bounded checkpoint — 41b

Ninth operation Black Tide: ten required objectives, visitor-support choices, distinct clue/finale, fantasy devices and optional nonblocking tide countdown; simultaneous clue and timer HUD. 39 regressions, 12 route variants, 96 natural/192 skip director cases, build/package passed. Rendered acceptance pending. Next Stage 42.

## Completed bounded checkpoint — 42a

Original Architect public research-art annex, prism/constellation reliefs, floor-aware inspections and actual Rapier entrance/return/camera. 40 regressions, build and package pass; no tenth mission authored yet. Rendered acceptance pending.

## Completed bounded checkpoint — 42b

Tenth operation Architect: 11 required objectives, two temporary crew perspectives and a new three-symbol paired puzzle with complementary hints, choice-specific clue/finale, underground saves. 42 regressions, six route variants, 106 natural/212 skip director cases, build/package pass. Rendered acceptance pending. Next Stage 43.

## Completed bounded checkpoint — 43a

Original Eclipse light chamber and fictional encounter staging, collision-backed floor/perimeter, two inspection points, actual Rapier route/camera and simulation spawn checks. 43 regressions, build/package pass. No eleventh operation yet; rendered acceptance pending.

## Completed bounded checkpoint — 43b

Eleventh operation Eclipse: ten objectives, prior Architect consequence/unknown, choice-specific clue/finale, paired logic and original light-chamber fictional echo encounter. 44 regressions, six route variants, actual Rapier and synthetic win/fail/retry, 118 natural/236 skip director cases, build/package passed. Rendered acceptance pending. Next Stage 44.

## Completed bounded checkpoint — 44

Twelfth operation Final Heist, 18 required objectives across multiple authored districts, nine prior-choice/unknown consequences, final promise, branch clue/ending, two puzzles and fictional final chamber echo. 45 regressions, 18 history/choice/difficulty variants, 130 natural/260 skip director cases, build/package passed. All twelve bounded operations now authored; rendered campaign acceptance pending. Next Stage 45.

## Completed bounded checkpoint — 45

Separate legitimate replay outcomes ledger, first-completion/unknown legacy preservation, deduplicated observed branches, twelve-row archive and original-outcome epilogue. 46 regression suites, build/package pass. Rendered archive and full campaign acceptance pending. Next Stage 46.

## Completed bounded checkpoint — 46

Validated cinematic shot data, branch caption/title, authored subtitle duration and skip cleanup; 46 regressions, 130 natural/260 skip cases, build/package pass. Public live playtest HTTP 200 failed to create WebGL context on cloud browser twice; real rendering acceptance not established. No manual deploy. Next Stage 47.

## Completed bounded checkpoint — 47

Two-pool LRU and safe shared-resource disposal, actual GLB fixture retained prop roots 78→18; campaign archive snapshot reads 37→2. 47 regressions, build/package pass. Structural measurements only; real FPS/heap acceptance requires WebGL-capable device. Next Stage 48.

## Completed bounded checkpoint — 48

Three fresh twelve-operation graphs across difficulty, 372 exact checkpoint reloads, choices/rewards and epilogues; compact dossier and home scroll/focus accessibility. 48 suites, build/package passed. Deterministic integration only; cloud computer is sole attached device, WebGL blocked and rendered desktop/mobile/human acceptance remains pending. Next Stage 49.

## Completed bounded checkpoint — 49

Updated official portal reference matrix and artifact preflight; patched development tool Vite/esbuild (full audit zero known advisories), original asset manifest refreshed. 48 regressions, build/package and numeric size/file checks pass. Actual rendered, iframe, physical, audio, rights and portal acceptance remain open. No SDK, upload, publish or manual deploy. Next Stage 50.

## Completed bounded checkpoint — 50

Consolidated exact development candidate after clean pinned install, 48 regression suites, Vite build, fresh audit zero known advisories and 12 package tests; two identical reproducible ZIPs. Full evidence and outstanding acceptance in [RELEASE_CANDIDATE.md](RELEASE_CANDIDATE.md). Actual desktop/mobile/browser, performance, beta, audio policy, rights and owner/portal approval remain open. No upload or release.
