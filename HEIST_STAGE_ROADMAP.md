> **Owner change (2026-12-26):** Steam-target Windows PC only. The mobile input and acceptance stages below are historical. PC01 desktop/graphics takes precedence; resume later story work only after PC01 checkpoint. See [PC01](docs/PC01.md).

# Production roadmap P1 | 44 proposed stages

**P1 baseline** — Stage 72 was the runtime at planning time. [Live status](PROJECT_STATUS.md) tracks implementation and authorization. H numbers and C chapter IDs are separate from the historical stage index. Follow the order below, even where dependencies would allow earlier work. A dependency is the minimum verified input. All stages require the current owner-approved scope, a clean understanding of master and the common checks below.

| Phase | Stages | Exit decision |
| --- | --- | --- |
| 01 Architecture and baseline | H01–02 | Can we isolate the campaign and measure the old experience safely? |
| 02 Progression | H03–05 | Can every player advance, retry and recover? |
| 03 Mobile | H06–08 | Can both hands control a full, readable view? |
| 04 Controller | H09–10 | Does close movement work in real rooms? |
| 05 Physics | H11–13 | Is one measured simulation sufficient? |
| 06 Combat | H14–15 | Are weapon handling and peaceful exits both viable? |
| 07 Cast | H16–18 | Can people react and recover without scripts stranding them? |
| 08 Building and characters | H19–21 | Does the bank support the story physically? |
| 09 Dialogue and films | H22–23 | Is the story clear when muted or skipped? |
| 10 Coordination | H24–26 | Can the medical release survive a real phone playtest? |
| 11 Campaign | H27–35 | Can nine chapters play in order without a menu reset? |
| 12 Endings | H36 | Are all branches, saves and epilogues consistent? |
| 13 Polish | H37–38 | Are assets cleared and cues accessible? |
| 14 Optimization | H39–40 | Do measured frame, memory and loading budgets pass? |
| 15 QA | H41–42 | Are advertised platforms and full human runs verified? |
| 16 Packaging | H43–44 | Can a reviewer reproduce and recover the private candidate? |

## Rules applied to every stage

- **Deliverables** include the listed implementation or evidence, a targeted automated regression under `tests/`, a recorded manual result with configuration, and updates to [status](PROJECT_STATUS.md), [handoff](HANDOFF.md) and [version history](VERSION_HISTORY.md). Paths below are likely change areas, with new files proposed. Paths default to `src/` except root files, `tests/`, `docs/`, `public/` and `tools/`. Use the [architecture](HEIST_TECHNICAL_ARCHITECTURE.md) and [mobile](HEIST_MOBILE_REQUIREMENTS.md) contracts.
- **Tests** reference [QA matrix](HEIST_QA_MATRIX.md) IDs. Apply B to all runtime changes and verify changed docs and links on all stages. H27–35 also require every field, checkpoint, interaction, cinematic, control and test in the corresponding [chapter brief](HEIST_CAMPAIGN_BIBLE.md). Play into each from the previous chapter and restore it without fixtures. Gate unfinished successors in private previews. Keep open acceptance separate from code completion.
- **Risk and effort.** Medium means bounded and reversible, High crosses systems or content paths, Critical risks saved progress, timing, access or release. Recommend the indicated ChatGPT model if available, otherwise the closest capable coding/reasoning model at that effort. Recommendations are informational. Extra High is reserved for cross-layer stall attribution.
- **GitHub.** Record the pre-stage SHA and remote head, verify each coherent slice and push to existing master only. No force, branch, PR or deployment. A large stage may take several sessions. Record partials as heist-hNN.1 etc. After acceptance, use the listed immutable checkpoint name and exact implementation SHA in a following docs commit. Create and verify its tag where supported. Verify remote synchronization. A failed acceptance stays open with evidence.
- **Recovery.** Each listed fallback describes what to restore on explicit owner rollback request. Use a new forward commit from the verified pre-stage tree, preserve later unrelated changes, export and protect saves, retain compatible readers and repeat affected QA. Never move a tag or rewrite history. Invalidate dependent acceptance until rerun.

## Phase 01 · Architecture and baseline

### H01 · Campaign boundary

**Implemented** [H01 evidence and save inventory](docs/H01.md) · **Requires** owner direction to begin · **Risk** High · **ChatGPT** GPT-6 / High

Isolate the existing boot path behind a mode registry. Add one legacy adapter, a disabled story descriptor, lifecycle tests and a map of every existing save key. No new menu choice yet.

- **Files** `main.js`, `game/modes.js`, `game/legacy.js`, `tests/modes.js`
- **Accept** Existing routes start identically. Old profiles remain byte-identical on registration. Exactly one loop and world after 20 transitions.
- **Automate** B + registry duplicate/dispose and key-diff tests.
- **Manual** Launch Home, training, exploration and a saved mission. Inspect focus after returning.
- **Checkpoint** `heist-h01` · **Rollback** restore direct legacy boot. **Limit** No bank assets or new saves.

### H02 · Baseline traces

**Implemented** [H02 trace and measurement limits](docs/perf/README.md) · **Requires** H01 · **Risk** Medium · **ChatGPT** GPT-6 / Medium

Capture cold start, first control, mission, pause and replay traces. Add opt-in phase marks, frame-debt and memory counters plus a hardware log template.

- **Files** `main.js`, `rendering/performance-report.js`, `tests/browser-performance.js`, `docs/perf/`
- **Accept** Report separates input, simulation, render, long tasks, wall clock and active play without network requests. Store raw baseline and missing-device list.
- **Automate** F + bounded buffers, disabled-path overhead and clock tests.
- **Manual** Repeat a 10-minute normal route on available hardware. Record the user's laptop as pending unless actually captured.
- **Checkpoint** `heist-h02` · **Rollback** disable probes. **Limit** No freeze attribution without correlated traces.

## Phase 02 · Mission progression

### H03 · Story and result resolver

**Implemented** [H03 evidence and scope](docs/H03.md) · **Requires** H01,H02 · **Risk** High · **ChatGPT** GPT-6 / High

Define story, standalone and replay intents, stable beat graph validator, completion event reducer and a legacy next-target adapter. Use inert two-chapter fixtures.

- **Files** `story/graph.js`, `story/session.js`, `story/legacy.js`, `missions/story-flow.js`
- **Accept** All valid starts yield an actionable target or an explicit ending. Reject cycles, missing joins, duplicate effects and illegal actor gates.
- **Automate** P + all 12 operations at three difficulties, gap and invalid-graph fixtures.
- **Manual** Trace both seeded seal paths and a selected replay against expected targets.
- **Checkpoint** `heist-h03` · **Rollback** select old catalog resolver. **Limit** No visible UI change.

### H04 · Durable saves

**Implemented** [H04 evidence and scope](docs/H04.md) · **Requires** H03 · **Risk** Critical · **ChatGPT** GPT-6 / High

Implement revisioned snapshots, prior generation, safe legacy finish journal, protected replay copy, export/import and migration fixtures. Add session-only warnings.

- **Files** `story/saves.js`, `story/legacy.js`, `missions/campaign.js`, `ui/recovery.js`
- **Accept** No silent data loss after any injected failure. Unknown versions retained. Reload recovers an acknowledged boundary once.
- **Automate** S + kill each write, best-only failure, quota, stale tab and repeated import.
- **Manual** Resume an old and a new fixture after forced close. Inspect warnings and backup recovery.
- **Checkpoint** `heist-h04` · **Rollback** disable new writes and retain both generations and journal. **Limit** Local storage can be evicted.

### H05 · Result and resume UI

**Implemented · H05.1–2** Meridian result actions, collapsible recap, explicit entry/retry intents and ending rediscovery. Full-render human and physical-device acceptance remain. [Handoff](HANDOFF.md).

**Requires** H03,H04 · **Risk** High · **ChatGPT** GPT-6 / Medium

Unify Home, selection, pause and win routing. Add focused Continue Story, protected replay, retry, Main Menu, pending ending and collapsible recap.

- **Files** `ui/menu.js`, `missions/mission.js`, `missions/mission.css`, `ui/results.js`
- **Accept** Every eligible result has one visible forward action. Generic Continue no longer strands the player. Double input loads once.
- **Automate** P + S, compare both seal probes and final completion.
- **Manual** Complete one full legacy operation, switch intent, retry, scroll recap and return after reload.
- **Checkpoint** `heist-h05` · **Rollback** restore prior menu with save adapter retained. **Limit** New story content remains disabled.

## Phase 03 · Mobile interface

### H06 · Viewport ownership

**Implemented (bounded)** — [H06 evidence](docs/H06.md) · [verified implementation](https://github.com/GlitchedPhoenix38/money-heist/commit/c9cdc4fda556a54426e794b0f207bf717ae2bfa6). Root measurement, native fullscreen and Fit, canvas/projection coverage and emulated Chromium embed/rotation tests delivered. Physical device, hardware/browser bars, human and complete accessibility acceptance remain open.

**Requires** H01,H05 · **Risk** High · **ChatGPT** GPT-6 / High

Create the game root, measurement controller, Fullscreen/Exit/Fit actions and projection diagnostics. Integrate safe insets and orientation lifecycle.

- **Files** `index.html`, `platform/index.js`, `rendering/view.js`, `ui/orientation-gate.js`, `ui/style.css`
- **Accept** Pass all settled bounds tolerances. World grows when available bounds grow. Denials leave an operable Fit state.
- **Automate** M + simulated resize burst, rejected request and delayed exit.
- **Manual** Compare actual scene edges before/after fullscreen and in a restricted iframe.
- **Checkpoint** `heist-h06` · **Rollback** restore prior resize ownership. **Limit** iPhone browser chrome may persist.

### H07 · Action ownership

**Implemented (bounded H07.1–2)** — Shared action ownership, movement/look continuity, hybrid override, hold/toggle aim, interruption and touch-only escape/mouse recovery verified in emulated browser and deterministic tests; [evidence](docs/H07.md). Full physical and human input acceptance remains open.

**Requires** H06 · **Risk** High · **ChatGPT** GPT-6 / Medium

Add common keyboard, mouse and touch actions, hybrid override, per-pointer routing, hold/toggle and neutralization on interruption.

- **Files** `main.js`, `ui/device-profile.js`, `ui/touch.js`, `ui/joystick.js`, `input/actions.js`
- **Accept** Simultaneous movement, look and action work. Zero sticky inputs and no duplicated edges in I.
- **Automate** I + radial response, lost capture, focus and mouse fallback.
- **Manual** Walk and aim with three fingers, then repeat using two thumbs and toggle aim.
- **Checkpoint** `heist-h07` · **Rollback** select old input adapter. **Limit** Physical comfort needs observation.

### H08 · Reachable HUD and menus

**Requires** H05,H07 · **Risk** Medium · **ChatGPT** GPT-6 / Medium

Author mirrored play layouts, large targets, expandable secondary actions, inventory, dialogue, result, pause and rotation focus restoration.

- **Files** `ui/touch.css`, `ui/menu.js`, `ui/inventory.js`, `ui/mission-choice.js`, `missions/hud.js`
- **Accept** Hit boxes, spacing, center clearance and recap comply with mobile contract at minimum size. Keyboard equivalents remain reachable.
- **Automate** M + I, hit tests and 200% text snapshots.
- **Manual** Finish conversation, inspect inventory and enter the next fixture without a keyboard.
- **Checkpoint** `heist-h08` · **Rollback** restore former layout and preserve result ordering. **Limit** Combat uses simulated HUD states until H14.

**Implemented (bounded)** — [H08 evidence](docs/H08.md). Verified mirrored grip, validated text scaling, More sheet, safe modal/result reflow and emulated input/rotation focus; physical devices, human comfort and full M/I acceptance remain open. Existing gameplay only; proposed bank campaign disabled.

## Phase 04 · Movement and camera

### H09 · Locomotion states

**Implemented** [H09 evidence and limitations](docs/H09.md) · **Requires** H07 · **Risk** High · **ChatGPT** GPT-6 / Medium

Implement walk/run, acceleration, crouch under clearance, stealth cues, carry, stagger and traversal with placeholder poses in a metric test room.

- **Files** `player/controller.js`, `player/locomotion.js`, `physics/world.js`
- **Accept** No speed boost on diagonals, ceiling penetration or uncontrolled motion on restart. Repeatable endpoints within 5 cm across display rates.
- **Automate** W + stamina, analog and low-ceiling traces.
- **Manual** Move through tight doors with keyboard and stick. Stop, pivot and carry a case.
- **Checkpoint** `heist-h09` · **Rollback** select legacy movement. **Limit** Final poses depend on H21.

### H10 · Shoulder and cover

**Requires** H09 · **Risk** High · **ChatGPT** GPT-6 / High

Build camera sweep, shoulder change, cover segment reservation, peek limits, obstruction reticle and reduced motion.

- **Files** `camera/follow.js`, `player/cover.js`, `physics/world.js`
- **Accept** No view through walls or firing around blocked muzzle. Clear cover with either shoulder and recover at door edges.
- **Automate** W + corner sweeps and blocked queries.
- **Manual** Aim against pillars and on stairs. Release Aim while rotating a phone.
- **Checkpoint** `heist-h10` · **Rollback** disable cover and restore follow path. **Limit** No live weapon damage.

## Phase 05 · Physics and interactions

### H11 · Simulation clock

**Requires** H02,H09,H10 · **Risk** Critical · **ChatGPT** GPT-6 / High

Move stepping to one world scheduler, set explicit timestep, isolate query-only resets, interpolate and cap catch-up. Compare 60 and 90 Hz.

- **Files** `main.js`, `physics/world.js`, `physics/clock.js`, `player/controller.js`
- **Accept** One simulation step per accepted tick, bounded debt, stable posture and legacy timing. Document selected rate and evidence.
- **Automate** W + count steps on reset/posture, 200 ms gaps and ten-minute drift.
- **Manual** Compare doors, jumps, camera and training at fixed refresh rates.
- **Checkpoint** `heist-h11` · **Rollback** restore original clock and controller as a pair. **Limit** Existing mismatch does not establish stall cause.

### H12 · Backend decision

**Requires** H11 · **Risk** High · **ChatGPT** GPT-6 / High

Create isolated, reproducible single-engine harnesses and record raw load, character, prop, joint, memory and mobile traces plus decision memo. Keep candidates outside game bundles.

- **Files** `tools/physics-bench/`, `docs/physics/`, `tests/physics-parity.js`
- **Accept** Apply architecture gate and retain Rapier if incomplete. One physics engine in production with unchanged package graph.
- **Automate** W + five runs per tier, settle heights, teardown and bundle scan.
- **Manual** Compare feel, lift and crowd collisions on the same desktop and phones.
- **Checkpoint** `heist-h12` · **Rollback** remove benchmark-only harness from active tooling. **Limit** Migration would be separately scoped.

### H13 · Interactive objects

**Requires** H11,H12 · **Risk** High · **ChatGPT** GPT-6 / Medium

Add focused interaction registry, hinged doors, access state, carry sockets, physical loose props, reservable lift and blocked-path recovery.

- **Files** `interactions/registry.js`, `physics/world.js`, `world/props.js`
- **Accept** Every blocked interaction explains why and can release. No clipping, duplicate props or unowned handles after reset.
- **Automate** W + 100 cycles, simultaneous claims and restore while busy.
- **Manual** Interrupt lifting, block a door, change stance and attempt an inaccessible action.
- **Checkpoint** `heist-h13` · **Rollback** disable new prop registry. **Limit** No broad destruction simulation.

## Phase 06 · Combat

### H14 · Handling and loadout

**Requires** H08,H10,H13 · **Risk** High · **ChatGPT** GPT-6 / Medium

Implement three fictional weapon profiles, equip wheel, aim, reticle, ammo, recoil, reload event and input parity in an isolated range.

- **Files** `combat/weapons.js`, `combat/loadout.js`, `ui/inventory.js`, `camera/follow.js`
- **Accept** All three feel distinct. Reload, swap, cancellation and role inventory conserve ammunition. Legacy energy kits unchanged.
- **Automate** I + deterministic shot intervals, ammo and blocked muzzle tests.
- **Manual** Use Aim, Fire, Reload and swap on both input schemes, including left-handed.
- **Checkpoint** `heist-h14` · **Rollback** disable range and new equipment. **Limit** Temporary animation and silent cue IDs.

### H15 · Encounter resolution

**Requires** H14 · **Risk** High · **ChatGPT** GPT-6 / High

Add danger telegraphs, hit reactions, downed/recovery states, protected-person fire inhibition, surrender and ceasefire objectives.

- **Files** `combat/encounter.js`, `combat/hits.js`, `ui/threat.js`
- **Accept** Same encounter permits a shot-free exit, a defensive exit and assisted retry. No points for harm or shots after ceasefire.
- **Automate** A + contact ordering, last-tick ceasefire and retry seeds.
- **Manual** Try blocked shots and surrender with captions only.
- **Checkpoint** `heist-h15` · **Rollback** revert encounter adapter together with reaction states. **Limit** Scripted opponents until H18.

## Phase 07 · People and response

### H16 · Navigation and perception

**Requires** H11,H13 · **Risk** High · **ChatGPT** GPT-6 / High

Produce walkable cells, portal connectors, lift links, occupancy reservations, sight/noise queries and stuck diagnostics.

- **Files** `actors/navigation.js`, `actors/perception.js`, `world/rooms.js`
- **Accept** Test crowd reaches required anchors or exposes a recovery route after closure. Occluded observers lack hidden knowledge.
- **Automate** A + W, blocked portal, failed path and mixed-rate traces.
- **Manual** Shadow a walking group through a busy two-way entrance.
- **Checkpoint** `heist-h16` · **Rollback** disable new nav scheduler. **Limit** Generic test-room geometry.

### H17 · Civilian and crew duties

**Requires** H15,H16 · **Risk** High · **ChatGPT** GPT-6 / High

Create persistent named roster, consent, family groups, aid, injury, escort, transfer acknowledgments and companion refusal.

- **Files** `actors/roster.js`, `actors/civilian.js`, `actors/crew.js`, `ui/roster.js`
- **Accept** Exactly 18 distinct protected IDs across all dispositions. No double release, disappearance or forced consent.
- **Automate** A + S, interrupted acknowledgment and helper replacement.
- **Manual** Separate and reunite a pair, rotate mid-escort and recover a refusal.
- **Checkpoint** `heist-h17` · **Rollback** freeze new roster mutations and restore previous schema reader. **Limit** No police group tactics.

### H18 · Guard and police response

**Requires** H15–H17 · **Risk** High · **ChatGPT** GPT-6 / High

Build guard challenge and yield, police command board, staged response, negotiated pauses, reassessment and withdrawal.

- **Files** `actors/guard.js`, `actors/police.js`, `actors/incident.js`
- **Accept** Police react only to confirmed signals. Every aggression path has a de-escalation or recovery route.
- **Automate** A + conflicting orders, distraction, ceasefire and path congestion.
- **Manual** Cross as an escort, then as a defender. Check visible intent and fair warning.
- **Checkpoint** `heist-h18` · **Rollback** disable coordinated response. **Limit** Tuning provisional before full scenes.

## Phase 08 · Bank and environment

### H19 · Playable building

**Requires** H13,H16–H18 · **Risk** High · **ChatGPT** GPT-6 / Medium

Build connected graybox club, arcade, bank floors, dispatch office, pier and terrace. Add real solids, sockets, room manifests and access map.

- **Files** `environment/reserve/`, `world/rooms.js`, `environment/builder.js`
- **Accept** All mission anchors reachable by the correct actor, including accessible alternatives. Adjacent cells load before crossing.
- **Automate** W + portal graph, collider and anchor checks.
- **Manual** Walk from club to terrace and back in both camera shoulders with a companion.
- **Checkpoint** `heist-h19` · **Rollback** unregister reserve manifests. **Limit** Materials are placeholders.

### H20 · Press and flood systems

**Requires** H17,H19 · **Risk** High · **ChatGPT** GPT-6 / High

Implement animated fictional machine, lot ownership, water-height stages, shared power, lift and accessible ramp fallback.

- **Files** `world/press.js`, `world/flood.js`, `environment/reserve/plant.js`
- **Accept** Machine stops safely, lots balance and all hazard states leave one viable exit. Occupancy survives cell unload.
- **Automate** W + S, jam and all power permutations.
- **Manual** Cut power mid-task and help an injured person take alternate route.
- **Checkpoint** `heist-h20` · **Rollback** disable plant state transitions. **Limit** Authored water levels, no fluid solver.

### H21 · Character and room art kit

**Requires** H09,H14,H19 · **Risk** High · **ChatGPT** GPT-6 / Medium

Deliver original metric rig family, named cast silhouettes, locomotion, aim, reload, aid and press poses, one lit hall and low LOD reference.

- **Files** `tools/blender/`, `public/`, `cast/motion.js`, `rendering/materials.js`, `ASSET_LICENSES.md`
- **Accept** Silhouettes distinguish key roles at phone size. Contact feet stay within 5 cm of planted points, grips align and all assets have evidence.
- **Automate** V + rig socket, scale, license and LOD manifest tests.
- **Manual** Inspect turns, climbing, dialogue and two-hand contact in the lit room.
- **Checkpoint** `heist-h21` · **Rollback** restore approved previous asset manifest. **Limit** Remaining rooms use kit pieces.

## Phase 09 · Cinematics and dialogue

### H22 · Subtitled conversation

**Requires** H08,H17,H18 · **Risk** Medium · **ChatGPT** GPT-6 / Medium

Build speaker-aware text, dialogue conditions, transcript, reading pace, refusal, timed-response assistance and localized line IDs.

- **Files** `story/dialogue.js`, `ui/dialogue.js`, `ui/social.css`
- **Accept** Every required decision works muted. Pause and interruption retain line and focus. No clipped reply at 200% text.
- **Automate** N + I, missing ID, slow reading and cancel tests.
- **Manual** Play a three-person disagreement by keyboard and touch.
- **Checkpoint** `heist-h22` · **Rollback** disable dialogue adapter. **Limit** No voice assets.

### H23 · Shot direction

**Requires** H10,H19,H21,H22 · **Risk** High · **ChatGPT** GPT-6 / Medium

Extend director with action and lighting cues, role anchors, safe framing, caption timing, still alternative and once-only release.

- **Files** `story/director.js`, `missions/director.js`, `rendering/film-effects.js`
- **Accept** Normal, skipped, interrupted and reduced-motion cuts yield same facts and collision-safe camera. Decisions cannot be skipped.
- **Automate** V + N, skip at each frame boundary, stale callback isolation.
- **Manual** Inspect opening, midpoint and exit on wide and short screens.
- **Checkpoint** `heist-h23` · **Rollback** select tested static framing. **Limit** No final chapter shot polish.

## Phase 10 · Crew and playable proof

### H24 · Persistent role control

**Requires** H04,H17,H18,H23 · **Risk** Critical · **ChatGPT** GPT-6 / High

Transfer player ownership, AI duty, camera, inventory, listener and save role between nearby and distant actors. Add eligible combat windows.

- **Files** `player/transfer.js`, `actors/crew.js`, `ui/switcher.js`, `story/saves.js`
- **Accept** One controlled actor at all times, old role carries on, correct role completes tasks. Blocked swaps preserve source and explain.
- **Automate** A + S, 100 transfers, blocked anchor, downed target and mid-reload.
- **Manual** Switch during pressure, cross to dispatch and reload at both ends.
- **Checkpoint** `heist-h24` · **Rollback** disable role control with safe anchor restore. **Limit** No unrestricted teleport.

### H25 · Consequences and command

**Requires** H03,H04,H20,H22,H24 · **Risk** High · **ChatGPT** GPT-6 / High

Define typed commitments, witness knowledge, loyalty changes, order response, limited cargo ledger and ending predicate fixtures.

- **Files** `story/facts.js`, `story/consequences.js`, `actors/orders.js`
- **Accept** All valid choices have reachable follow-ups and visible costs. Each ending reachable, no negative cargo or orphaned actor.
- **Automate** N + exhaustive bounded combinations, S and replay diff.
- **Manual** Compare a broken promise and kept promise in the same saved situation.
- **Checkpoint** `heist-h25` · **Rollback** disable effects and preserve snapshots. **Limit** Dialogue and pacing need real chapters.

### H26 · Medical-release slice

**Requires** H05–H08,H15,H18,H20–H25 · **Risk** Critical · **ChatGPT** GPT-6 / High

Build a reusable C04 segment from the outside call through ramp and five receipts to power dip. Include art, controls, retry, result and next-beat fixture.

- **Files** `story/chapters/c04/`, `environment/reserve/clinic.js`, `tests/heist/slice.js`, `docs/playtests/`
- **Accept** A new player can negotiate, switch, escort and resume with 13 inside. Must pass a physical phone playtest and record F before chapter expansion.
- **Automate** P + S + I + A, kill during last receipt.
- **Manual** One desktop and one physical phone unassisted run, including a failed pause. Log confusion and frame times.
- **Checkpoint** `heist-h26` · **Rollback** hide slice, retain validated lower layers. **Limit** No full story or release claim.

## Phase 11 · Chapters in production order

### H27 · C01 A room above the tide

**Requires** H26 · **Risk** Medium · **ChatGPT** GPT-6 / Medium

Deliver playable club, conversations, demonstration, training shortcuts, pledge and ferry transition.

- **Files** `story/chapters/c01/`, `environment/reserve/club.js`
- **Accept** Four roles introduced, safe stop demonstrated, one durable pledge and valid ferry entry.
- **Automate** Both pledges, failed lift retry, shortened tutorial.
- **Manual** Recruit in different orders and resume as Tamsin.
- **Checkpoint** `heist-h27` · **Rollback** disable club entry. **Limit** No bank entry yet.

### H28 · C02 Closing bell

**Requires** H27 · **Risk** High · **ChatGPT** GPT-6 / Medium

Deliver ferry arrival, crowd reunion, bracing sequence, announcement and shutdown.

- **Files** `story/chapters/c02/`, `environment/reserve/arcade.js`
- **Accept** 18 occupants accounted for, one spokesperson fact and no mandatory shot. No lost C01 pledge.
- **Automate** Both speaker states, collision recovery and counter restore.
- **Manual** Play with stick brace toggle and inspect crowd readability.
- **Checkpoint** `heist-h28` · **Rollback** end preview at ferry. **Limit** Crisis response awaits C03.

### H29 · C03 Someone else's keys

**Requires** H28 · **Risk** Medium · **ChatGPT** GPT-6 / Medium

Deliver clinic move, anxious pair, board delegation, machine discovery and outside call.

- **Files** `story/chapters/c03/`, `environment/reserve/clinic.js`
- **Accept** Two working convoy leaders and a valid alternate volunteer. Press visible and call queued once.
- **Automate** Speaker × board combinations, refusal and cold restore.
- **Manual** Follow the convoy and check that seats reflect actual occupants.
- **Checkpoint** `heist-h29` · **Rollback** end preview at announcement. **Limit** Call negotiation follows.

### H30 · C04 An open line

**Requires** H29,H26 · **Risk** High · **ChatGPT** GPT-6 / Medium

Expand the existing slice with witness verification, identity decision, observer, family testimony and power cut. Remove fixture dependency.

- **Files** `story/chapters/c04/`, `environment/reserve/dispatch.js`
- **Accept** C03 staffing alters escort. Five acknowledged exactly once. C05 receives power and disclosure facts.
- **Automate** Replace seed with C01–03 saves, both observer paths and timed retry.
- **Manual** Run the exchange without firing and interrupt on arrival.
- **Checkpoint** `heist-h30` · **Rollback** restore fixture-only slice and gate C04. **Limit** Mechanical payoff follows.

### H31 · C05 The second issue

**Requires** H30 · **Risk** High · **ChatGPT** GPT-6 / Medium

Deliver register scene, consent, press animation, weighing bridge, lot split and signature reveal.

- **Files** `story/chapters/c05/`, `world/press.js`
- **Accept** One lot and powered lift or two and idle lift. Pledge changes help. Reveal survives interruption.
- **Automate** Consent permutations, jam, ledger and blocked guard.
- **Manual** Play machine with no sound or drag, then inspect both outcomes.
- **Checkpoint** `heist-h31` · **Rollback** end preview before press. **Limit** No operational currency simulation.

### H32 · C06 A signature in the rain

**Requires** H31 · **Risk** High · **ChatGPT** GPT-6 / High

Deliver contested witness crossing, observer variation, cover encounter, confession and evidence custody.

- **Files** `story/chapters/c06/`, `actors/incident.js`, `combat/encounter.js`
- **Accept** Both routes reach evidence decision without firing. Fire produces a medical obligation and no softlock.
- **Automate** Shot-free and defensive routes, blocked muzzle, witness fallback, truce and retries.
- **Manual** Compare both lift states during confrontation and swap under pressure.
- **Checkpoint** `heist-h32` · **Rollback** gate confrontation and retain C05 result. **Limit** Risk of difficulty spikes requires H41.

### H33 · C07 Six seats

**Requires** H32 · **Risk** High · **ChatGPT** GPT-6 / Medium

Deliver supervised exchange, consent dialogue, conditional medical duty, boarding and manifest update.

- **Files** `story/chapters/c07/`, `environment/reserve/pier.js`
- **Accept** 11 safe and seven inside. Exactly one of Sena and Omi released. Private addresses never rendered.
- **Automate** All six-person cohorts, consent refusal, bridge loss and duplicate receipt.
- **Manual** Count coats at the launch and verify who remains after restart.
- **Checkpoint** `heist-h33` · **Rollback** hold preview at evidence result. **Limit** Final seven remain inside.

### H34 · C08 What the water takes

**Requires** H33 · **Risk** High · **ChatGPT** GPT-6 / High

Deliver gallery evacuation, dispatch allocation, counterweight, loyalty repair and accessible exit preparation.

- **Files** `story/chapters/c08/`, `world/flood.js`, `actors/orders.js`
- **Accept** Seven reach gallery with one viable route, reconciled lots and a helper. Zero cargo permitted.
- **Automate** Cross product of cargo, aid, route and helper states.
- **Manual** Refuse restitution, lose lift power and finish with assisted carry.
- **Checkpoint** `heist-h34` · **Rollback** disable allocation and retain C07 save. **Limit** Cargo consequences resolve next.

### H35 · C09 Last boat upriver

**Requires** H34 · **Risk** High · **ChatGPT** GPT-6 / High

Deliver both exits, final headcount, surrender or workers' landing, skiff steering, rescue and epilogue-pending snapshot.

- **Files** `story/chapters/c09/`, `environment/reserve/terrace.js`, `player/skiff.js`
- **Accept** 18 unique safe, stranded crew accounted for, cargo committed once. Player controls departure on both routes.
- **Automate** All four dispositions, skiff failure, retry and interrupted berth.
- **Manual** Complete both departures using steering assist and manual controls.
- **Checkpoint** `heist-h35` · **Rollback** gate finale at prepared exit. **Limit** Epilogue presentation pending H36.

## Phase 12 · Endings and long saves

### H36 · Epilogue and replay

**Requires** H25,H35 · **Risk** Critical · **ChatGPT** GPT-6 / High

Author four union-hall outcomes, individual codas, credits, rewatch and replay isolation. Freeze content aliases and migrate internal test saves.

- **Files** `story/epilogue.js`, `story/saves.js`, `story/chapters/c09/`, `ui/results.js`
- **Accept** Every valid final state yields exactly one visit, playable credits exit and stable finished status. Canon unchanged after replay.
- **Automate** N + S + P, full graph and all migration fixtures.
- **Manual** Visit each ending including custody, revisit from Home and replay an earlier choice.
- **Checkpoint** `heist-h36` · **Rollback** retain epilogue-pending snapshot and compatible reader. **Limit** Full human campaign assessment still open.

## Phase 13 · Visual and audio polish

### H37 · Art continuity

**Requires** H21,H23,H36 · **Risk** High · **ChatGPT** GPT-6 / Medium

Complete original room materials, hero performances, supporting NPC variations, evolving flood line, lighting, captions and shot corrections.

- **Files** `environment/reserve/`, `cast/`, `rendering/`, `public/`, `ASSET_LICENSES.md`
- **Accept** All mandatory clues, actors and door states readable at Low and High. No unresolved asset rights or missing LOD.
- **Automate** V + manifest, bounds and matched-view checks.
- **Manual** Inspect every chapter transition and compare occupied vs evacuated hall.
- **Checkpoint** `heist-h37` · **Rollback** restore prior cleared visual pack. **Limit** Final budget checks may require cuts.

### H38 · Sound accessibility

**Requires** H22,H36,H37 · **Risk** Medium · **ChatGPT** GPT-6 / Medium

Audit legacy isolation. Deliver captioned machinery, threat and movement event sheet, channel controls and approved effects only after policy decision. Otherwise ship silent new-story path for review.

- **Files** `audio/sound.js`, `audio/story.js`, `settings.js`, `ASSET_LICENSES.md`
- **Accept** Every cue has a text equivalent. No unauthorized sound or service, stuck nodes or altered legacy preference.
- **Automate** V + audio lifetime, pause and mute regressions.
- **Manual** Finish standoff and press scenes muted. Inspect any approved effects separately.
- **Checkpoint** `heist-h38` · **Rollback** mute new cue layer and retain captions. **Limit** Voice optional. Audio policy remains owner-controlled.

## Phase 14 · Optimization

### H39 · Frame stalls and lifetime

**Requires** H02,H11,H36,H38 · **Risk** Critical · **ChatGPT** GPT-6 / Extra High

Trace recurring frame gaps on the reported class of hardware, rank long tasks, bound hot allocations, path and animation queues, WASM handles, sync writes and audio work. Commit only measured fixes.

- **Files** `main.js`, `actors/`, `physics/world.js`, `audio/`, `tests/browser-performance.js`, `docs/perf/`
- **Accept** Matched before/after data meet F CPU and lifetime limits or stage stays open with trace gaps. Regression route unchanged.
- **Automate** F + 20 lifecycle loops, step and task counters.
- **Manual** Repeat long ordinary sessions on laptop and phone with diagnostics off and on.
- **Checkpoint** `heist-h39` · **Rollback** revert individual measured changes in reverse order. **Limit** Unreproduced hardware stalls remain explicit blockers.

### H40 · GPU and loading

**Requires** H19,H37,H39 · **Risk** Critical · **ChatGPT** GPT-6 / High

Profile cold assets, shader warm-up, batching, cell disposal, adaptive scale, LOD, shadow frequency, texture size and sustained heat.

- **Files** `rendering/view.js`, `rendering/frame-budget.js`, `world/rooms.js`, `public/`, `docs/perf/`
- **Accept** Meet F loading, frame and resource limits per declared tier with readable Low preset. No hidden benchmark settings.
- **Automate** F + program counts, target resize, cache and repeated quality changes.
- **Manual** Move from dark hall into rain during high crowd load. Compare first and warm entries.
- **Checkpoint** `heist-h40` · **Rollback** restore prior preset and asset manifest together. **Limit** Unmeasured devices unsupported.

## Phase 15 · Acceptance

### H41 · Cross-browser and human runs

**Requires** H36,H38,H40 · **Risk** High · **ChatGPT** GPT-6 / Medium

Deliver production desktop/embedded matrix, accessibility audit, five first-play logs, branch and pacing report, severity-ranked fixes and reruns.

- **Files** `tests/heist/`, `docs/playtests/`, `HEIST_QA_MATRIX.md`, `affected modules`
- **Accept** All supported browser paths pass, four endings seen, no progression or data-loss blockers. Compare observed chapter times with targets.
- **Automate** B, P, S, W, A, N, V in supported browsers.
- **Manual** Two full contrasting unseeded runs plus alternate endings, keyboard-only and text-only runs.
- **Checkpoint** `heist-h41` · **Rollback** withdraw failing candidate and bisect fix. **Limit** Emulation cannot certify phones.

### H42 · Physical phone and laptop signoff

**Requires** H40,H41 · **Risk** Critical · **ChatGPT** GPT-6 / High

Record Android Chrome, iPhone Safari and reported GPU-class hardware results with device versions, thermal soaks, fullscreen limits, grip notes and retests.

- **Files** `docs/devices/`, `tests/heist/`, `HEIST_QA_MATRIX.md`, `affected modules`
- **Accept** M, I and F pass on declared devices. Any untested or failing target remains open or explicitly removed from support with owner decision.
- **Automate** Real-device input playback where available plus viewport and soak assertions.
- **Manual** Use touch only, app switch, call interruption, both rotations, denied fullscreen and a long release scene.
- **Checkpoint** `heist-h42` · **Rollback** withdraw failing preset or candidate. **Limit** Device families outside matrix unverified.

## Phase 16 · Packaging and private release readiness

### H43 · Private candidate

**Requires** H37,H38,H41,H42 · **Risk** High · **ChatGPT** GPT-6 / Medium

Enable accepted story entry for candidate, keep named legacy access. Produce relative static build, rights inventory, reproducible archive, digest and supported-device notes.

- **Files** `main.js`, `ui/menu.js`, `vite.config.js`, `tools/package.py`, `tools/publisher_preflight.py`, `PUBLISHING_READINESS.md`
- **Accept** Clean extraction runs in nested and iframe hosts with no debug hooks, unexpected requests, unlicensed files or save regression.
- **Automate** B + R, integrity and candidate smoke.
- **Manual** Launch extracted build fresh and with Stage 72 data. Inspect credits and both campaign entries.
- **Checkpoint** `heist-h43` · **Rollback** restore previous entry flag and package manifest. **Limit** Private artifact only, no submission.

### H44 · Recovery and release review

**Requires** H43 · **Risk** Medium · **ChatGPT** GPT-6 / Low

Verify candidate SHA and archive digest, rehearse forward restoration on disposable copy, document save compatibility, unresolved defects and go/no-go report.

- **Files** `RELEASE_CANDIDATE.md`, `VERSION_HISTORY.md`, `PROJECT_STATUS.md`, `HANDOFF.md`
- **Accept** Owner can locate exact recoverable builds and evidence. No unowned blocker or implicit public release.
- **Automate** R + archive diff, recovery smoke and protected-save comparison.
- **Manual** Independent reviewer follows continuation prompt and locates both recovery anchors.
- **Checkpoint** `heist-h44` · **Rollback** retain prior private candidate and record no-go. **Limit** Public launch and publisher approval are separate decisions.
