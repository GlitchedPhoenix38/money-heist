# Project status — The Grand Heist

## 2026-12-25 — Stage 11 reusable operation framework

- Parent `9448f5a543fdc7eb7b3756e42e76d24552d4a883`. Owner confirmed Sol/High for Stages 11 and 13. Extracted the mission catalog and runtime definition contract. Mission selection, HUD, puzzles, cinematics, encounter setup and shared collectible pools now use the selected definition. The original Dawn graph, cinematics, values, difficulty, controls, save keys and v1 schema remain intact. Per-operation checkpoint and best isolation, prerequisite unlock, saved dossier preference and Continue fallback work at the data layer. Only Crimson Dawn is registered at this checkpoint; no new map/audio or asset changes.
- PASS: six existing deterministic suites plus new `tests/mission-framework-regression.js` (historical v1 checkpoint, unlock, independent saves/bests, selection/fallback, storage refusal), production build (85 modules) and local package (12 entries, 2,698,428 bytes, SHA256 `3001b36bc5ee37b8d93ca6088b1bb3f8ad28276f47ca49e01cc9580987d032e0`). Production Chromium smoke running at checkpoint; outcome to be recorded next. Full playthrough and hardware acceptance still open.
- Next: register one original follow-up operation rooted in existing Meridian locations, add its dialogue, puzzle, encounter, independent record and dossier UI, then verify both operations using targeted browser/graph tests. No deployment.

## 2026-12-25 — Settings recovery and local save isolation (Stage 21)

- Parent `5684851bc3f8976834eaa1883efbc8ad180fe71c`. Post-progression `stage5-production-smoke.js` passed (exit 0, nested path, mission start/skip/continue, no QA/errors/external requests). Continued same cloud-suitable local storage milestone with an actual reproduced defect: seeded invalid difficulty/count/mission level in `meridian-settings`; opening Training raised `Cannot read properties of undefined (reading 'count')`, leaving the start buttons absent. Pre-fix `tests/settings-recovery-browser.js` failed.
- Added `src/settings.js` with GPU-derived defaults and per-key type, enum and range checks matching the existing menus; preserve valid values, including zero and boolean legacy on/off options. Ignore unknown keys, runtime-only preset/stage data, non-object/corrupt JSON, and storage read/write exceptions. Load does not rewrite saved values; next ordinary settings change persists only known validated fields. Mission/checkpoint/best/journal/Foundry keys untouched. Main uses `loadSettings`/`saveSettings`. No graphics default reductions, schema migration, audio redesign or dependencies.
- Same browser test post-fix exited 0: invalid values recovered, valid sensitivity/mute/shake retained, Training and Mission Selection open, real difficulty/count/mission changes persist across reload, mission best 12345 and prior field save unchanged, no browser errors. `npm run test:regression` now six suites and all PASS, including settings validation/fallback. Production build and package PASS (83 modules, 12 entries, 2,697,349 bytes; SHA256 `d08a358cfc56f7161f3c54906a6132f05c252a4d69aa4a806899592a8178628c`). At verified implementation `d1155057ccf83d16de16d1266aa40973406269c3`, final `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/stage5-production-smoke.js` exited 0: nested production assets, exploration and mission start/skip/continue, no QA/errors/unexpected external requests. No deployment or archive upload. The local progression/settings milestone is complete.

## 2026-12-25 — Stage 14/18 local replay progression

- Owner confirmed Sol/High and cloud-suitable remaining development. Parent is `fcb5095cd38b616fa9323538d1db15dac5ee8c61`. Implemented bounded replay progression, not a new campaign or balance change: `src/training/records.js` stores independent highest score, fastest completion and clear count by Training/Survival, difficulty and actual drones per wave. One-way complete-only write; no partial survival, defeated, abandoned or restarted run records. Preset and matching custom count share a record. Separate versioned `meridian.foundry.v1`, strict row validation and memory fallback. Foundry menu displays selected-category records, result screen highlights improvements. Mission save/scoring, equipment, wave health and assets unchanged.
- Meridian relay now persists a valid finished fastest time as optional `relayBest` in `meridian.field.v1`, preserving earlier chapter counts, stamps and unlocks. Current relay still session-only, no power/currency rewards. README and design notes updated. `npm run test:regression` now runs all five existing/new deterministic suites; `npm test` remains the historical play script.
- PASS: `npm run test:regression`, `tests/progression-browser.js` in software Chromium 158 at 640×440 (normal mode, one-drone completion/defeat and survival wave fixtures; recorded training 340/12s and survival 1120/42s only after final wave, reload and count filtering, no mission best or browser errors). Fixtures do not prove actual combat victory. `tests/progression-ui-browser.js` passed at 1280×720 desktop and 844×390 landscape touch with actual menu/journal DOM and CSS, category filtering, accessible scroll and relay label from persisted record. Inspected two actual game menu/result captures and lightweight desktop/touch UI captures; avoided wrapped training action labels and reran UI test. No historical captures changed; real mobile acceptance open.
- Final build/package PASS: 82 modules, 12 entries, 2,697,021 bytes, SHA256 `5257dc63ea38c3322de2e251c0c852e5553cd6da5f2f2a800cf1aea0f2a728a2`. Local ignored candidate only, no deployment, new external dependency, audio policy or SDK changes. Post-change production smoke and storage settings resilience are next in the cloud work; hardware full playthroughs/profile remain blocked.

## 2026-12-24 — Mission finale checkpoint action fix

- Parent `c3c5f3dc3500ac585bc532f2fe3a8781b66396d0`. Revised `gameplay-browser.js mission` used synthetic relative viewing input, then real keyboard movement; reached Vale and Grand Atrium (2/12), timed out on the longer walk to Prism at z=-1.63. `tour` verified real crouch/jump/landing and walked to z=1.51, then timed out approaching closed doors. Both 90-second condition limits in software Chromium; no console/page errors, no confirmed traversal defect or full playthrough. Hardware verification remains necessary.
- Added `tests/mission-checkpoint-browser.js`: generates legitimate v1 save fixtures using actual campaign logic, then exercises public Continue/Retry and puzzle/result controls. In `finale` mode on the old code, entering the seal from a valid checkpoint completed the mission and cleared the save; pausing the finale still offered an active Retry checkpoint button (would start a new mission). Fixed `src/ui/menu.js` to disable Retry when no saved checkpoint exists, like Home's Continue. No art, balance, save schema or audio changes.
- PASS at verified implementation `e52b216c7f89add54b8988f2b9687b004aac7cda`: `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/mission-checkpoint-browser.js finale` exited 0. From a valid seal fixture: completed 12/12 requirements, optional 1/2, 6400 loot, 7500 total, best 7500; paused finale with disabled retry, resumed/skipped, reloaded, Continue disabled and best persisted. `retry` exited 0: deliberate defeat at echo, real failure menu and Retry, 145 HP, [12,36,5] ammo, two drones, 6400 loot, unchanged objective list; reload/Continue restored echo. `timeout` exited 0: seeded 0.15-second timer expired naturally, actual ring puzzle solved without bonus, Retry preserved zero remaining. No browser errors. These are fixture-based checks, not a full mission victory or natural defeat/timeout duration test.
- Post-fix PASS: `foundation.js`, `stage5-regression.js`, `field-regression.js`, `late-stages-regression.js`, `npm run build` and `python tools/package.py` (12 entries; 2,695,695 bytes; SHA256 `8c0daacbd57f4968fec64925470db68df62416e3bd5192853f797161a33f9326`). `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/stage5-production-smoke.js` exited 0: nested production hosting, exploration, mission start/skip/continue; no QA, console/page errors or unexpected requests. No deployment or uploaded archive.
- Two new local ignored production captures at 640×440/Low (menu and initial square) inspected: original character/bank and navigation/HUD visible, no obvious missing assets or control overlap in those two frames; noticeable low-resolution aliasing. No historical captures overwritten, no visual redesign, motion or higher-quality/hardware visual sign-off. A real GPU is still required for trustworthy frame measurements and long traversal. This bounded software audit is complete.

## 2026-12-24 — Public gameplay audit, training input checkpoint

- Owner confirmed Sol/High for full gameplay and diagnostics. Parent is verified `a7dd526983ead70d0a92f2559518863595e02b21`. GPU device unavailable; tested Chromium 158.0.8127.0, ANGLE SwiftShader, 640×440 viewport, Low quality, 416×286 effective canvas. No hardware measurement or visual/performance acceptance claimed.
- Introduced `tests/gameplay-browser.js` with independent `training`, `tour`, `mission` modes and read-only QA observations, genuine keyboard and mouse buttons, state-based wait conditions, and automatic local Vite server. `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/gameplay-browser.js training` exited 0: Easy start (3 drones, 145 HP), aimed pulse consumed ammo, recharge, device switch, shoulder swap, pause froze simulation time, restart restored health/ammo/count/score; no browser errors. Does not prove a full training victory.
- Initial mission traversal missed Vale because the headless capture changed the camera heading (player reached x=-2.50, z=1.96 with first objective unfinished). A follow-up absolute mouse alignment attempt could not converge. No gameplay defect proven. Current harness aligns using a synthetic relative mousemove through the public input handler, without modifying simulation state. Rerun mission and tour; these modes are not yet passed. No runtime code, assets, dependencies, builds, deployment or audio changes in this checkpoint.

## 2026-12-24 — Late-stage regression and touch input fix

- Previous verified checkpoint `99a7593f0d3fd5c62f13767ba18be07a2b0b161e`. Added `tests/late-stages-regression.js`: actual tour inspection routing, wrong-floor/stale prompts, all three field chapters, six notes, earned stamp persistence, relay timing, Sunrise Study unlock/solve/reset, steward awareness, non-mutating mission radio and standalone lifecycle order. All pass; fixture positions do not prove routes walkable.
- Reproduced a real touch-input defect in Chromium using `tests/touch-browser.js`: a touch on the canvas emitted compatibility `mousedown`/`mouseup` events, which the old combat input handlers treated as firing. That test failed before the fix. The view now cancels the compatibility mouse sequence when beginning a touch look; combat mouse handlers also reject touch-generated mouse-button events. The same test passes afterward, including look drag, real mouse, Pulse, Aim, pointer cancellation and Book. No action balance or audio changes.
- Post-fix PASS: four deterministic test scripts (`foundation`, `stage5-regression`, `field-regression`, `late-stages-regression`), targeted touch browser test, `npm run build` (81 modules), and `python tools/package.py` (12 entries, 2,695,686 bytes; SHA256 `827f26ed9997065c0a682f71a672fa81fcb2e8866c12e4766ea94f927ee504cf`). Local ignored candidate only; not uploaded, released or deployed.
- Verified implementation checkpoint `9cb040dca6c799fe01023590cf2f3c6bc85393c0`. After the initial combined mobile run was interrupted by a development reload, reran `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/late-stages-browser.js --survival` and `--field` separately; both exited 0 with no browser errors. The 844×390 landscape-touch emulation verified public launch, locked/unlocked journal choices, the first two chapters, touch and keyboard inspections at placement fixtures, Sunrise Study open/neighbor swap/reset/exit; actual training canvas tap did not spend ammunition, fixture-triggered next wave carried health/score/time and restart restored wave one. Both runs verified standalone ready/play/pause ordering. These are integration checks, not full walks, combat playthroughs, or real mobile acceptance.
- Post-fix `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/stage5-production-smoke.js` also exited 0: nested hosting assets, free exploration, Crimson Dawn start/skip/continue, no production QA hook, browser errors or external requests. No hardware GPU available, so no FPS/performance or cross-browser claims. All targeted checks for this audit checkpoint have completed; full acceptance gates remain open.

## 2026-12-24 — Regression audit resumed; baseline build verified

- Owner authorized testing and development again and confirmed the selected Sol/Extra High setting. The earlier test/build deferral in historical entries no longer applies. Keep the playbook read-only, preserve prior work, report every meaningful update in chat, and maintain handoff notes at checkpoints. Model/effort confirmation applies to the next materially different task; no SDK, deployment, or audio-policy change authorized.
- Rollback baseline on `master`: `98341b6627f64269235dc56c8d07a3be3cb61bb6`. Existing `AGENTS.md`, shared playbook and handoff cover the development workflow. No duplicate or unattended CI added.
- A fresh checkout worked using the environment's trusted CA (`git -c http.sslCAInfo="$SSL_CERT_FILE" clone ...`). `npm ci` with Node v24.24.0 / npm 11.21.3 installed the lockfile without tracked changes (esbuild postinstall approval warning; the actual build worked).
- PASS at the baseline: `node tests/field-regression.js`, `node tests/foundation.js`, `node tests/stage5-regression.js`, `npm run build` (81 modules), and `python tools/package.py` (12 entries; ZIP 2,695,682 bytes; SHA256 `52f8af5e283e8ed19c29b8d8b4ca17376e0467ff72b4c66eaf38bc67008dbaad`). No public release or package upload. These checks cover journal/relay/guidance logic, Stage 4 v1 save compatibility, collisions and movement, campaign routing and simulation combat, build and archive integrity; not a complete playthrough.
- Local installed Chromium wrapper initially lacked a binary. Playwright CDN download returned HTTP 403. Isolated `@sparticuz/chromium@158.0.1` installed from npm without changing game dependencies; executable `/tmp/chromium` reports Chromium 158.0.8127.0. No hardware GPU detected. `CHROME_PATH=/tmp/chromium PROFILE_SW=1 node tests/stage5-production-smoke.js` reported PASS: built subdirectory assets, free exploration launch, mission start, cinematic skip, continue, no production QA hook or external requests and no browser errors. Software rendering only.

Historical checkpoint notes below remain evidence for their own commits.

## Stages 10 and 14 — Unlock crew tools for field assignments

Completed chapters unlock Rook’s straight-line range, Lumen’s floor cue and Sable’s next inspection preview. Toggle in J. Shared authored locations with the inspection system. Added unexecuted regression cases. The earlier Stage 10 note refers to C, superseded by H.

Parent on master: 06c3fcaad5d215ad5456e0eefb58adf7eb268d62. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 24 preparation — Validate candidate archive before replacement

Packaging source checks both license notices, all six GLBs against public originals, ZIP integrity and development references before replacing a candidate. Historical Stage 4 archive stays separate. No archive generated, signed off or published.

Parent on master: a4a0aff1d5526f21c9ddd46bef13484ce807beb4. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 23 preparation — Standalone lifecycle events

Expose deduplicated ready, gameplay and pause events within the document. Suppress play during dialogue, scenes, puzzles, hidden pages and menus. No portal, network traffic, publisher SDK, ad integration or deployment. Verify host event order when authorized.

Parent on master: 7a89f558981db0346347b72911ab3f7518551758. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 22 preparation — Small screens and pointer recovery

Make short menus scrollable, wrap field objectives, handle pointer cancellation and suppress duplicate look from touch-generated mouse events. No device validation, user feedback or beta acceptance yet.

Parent on master: 18caf38128f631fdb859bc32286fd727ba09ed65. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 21 preparation — Field regression cases and survival feedback

Added unexecuted Node regression cases for field progression, storage and relay. Allow isolated storage injection. In-game wave counter and disabled-entry navigation fix. No alpha pass claimed.

Parent on master: f00b86089db98711e947d7a036fbe7b1966d9f3c. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 20 — Reduce repeated HUD and marker work

Skip unchanged text writes in exploration and reuse the camera transform between mission markers. Cache formatted loot until the value changes. No frame rate claims. Hardware profiling deferred.

Parent on master: 283a68de7515e76a065a75a35d24b49bd1fd4e90. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 18 follow-up — Three-wave Foundry survival

Optional survival drill resets arena between waves and carries health, score and time. Uses selected training configuration. Inspect wave transition, defeat, restart and mission isolation in play.

Parent on master: 866c687b69d1c921c06ce0290499d69f717d7b2e. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 19 — Landscape touch controls

Coarse-pointer landscape UI for movement, drag look, interaction, journal, crew, cinematic skip and combat. Clear held touches on mode change, blur and lost capture. No device or layout testing. Check pointer lock, multi-touch aim and pulse, safe areas, menus, pause and tablets with mice.

Parent on master: 34abeafb69b3af0f03d9c5cf9136c6919ff28f45. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 18 — Meridian relay time trial

Optional five-stop relay starts on the square mosaic. Clock tracks active exploration simulation only, with session best and explicit restart. No progression rewards. Validate pause, finish, reset, competing prompts and timer accuracy. Survival mode still outstanding.

Parent on master: ce5e66bcb1148267b0d421506b167a8c13beb734. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 17 — Immediate mute and channel updates

Apply gain changes when settings change, cancel pending transitions on mute, and avoid re-scheduling unchanged channel levels. Existing music and synthesis remain. Audio redesign awaits policy confirmation. Listen for transition clicks and verify pause, resume and individual channels.

Parent on master: e909f91ac471ebc52d758fe28b741b81a9dcb197. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 16 — Control reference, journal navigation and readable guidance

Add field assignments to the dossier and bindings. Journal keyboard selection skips locked entries and scrolls on short screens. Preserve original menu button labels. Verify keyboard focus, long subtitles and settings at narrow widths.

Parent on master: e4b511aa06dcd7a5c1113dfb5064d9f50c1dec89. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 15 — Framing, shot transitions and reduced motion

Give the opening a slow push, hold the crew portraits, pull back for the skyline. Respect reduced motion with fixed compositions and immediate camera return. Preserve authored duration, captions and skip. Restore C crouch by moving radio to H. Check first-frame skips, FOV, clipping and final skyline in play.

Parent on master: 68d98005dc1ca8406e56cb8519a6224694390d2b. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 14 — Archive stamps and collector commentary

Earn three permanent journal stamps. Each unlocks a story detail, and collecting all three adds a transcript of the archive ending. Preserve earlier field counts. Verify first completion, replay and storage refusal.

Parent on master: b18bfd99ce8e44c1d555b21364d2b7e12764fa4d. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 13 — The last tram and First issue

Two new chapters follow the missing print across both street rooms and the gallery. Ordered prerequisites are retained on replay. Check the west and east approaches, inspections, chapter transitions and reload.

Parent on master: fb1ecd60901606fef5847dd5e84835b5b7df09b9. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 12 — West print room and east tram shelter

Two open-front street interiors flank the bank outside the pedestrian lanes. E reads each display. Check approach, roof clearance, street props, side walls and night lighting in play. No new district streaming.

Parent on master: 5f5a60622c6e98a76707a313bd1ca0cff1dd87b5. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 11 — Field assignment journal and checkpoints

J opens a field assignment selector via the social modal. Ordered inspections advance one step at a time. Independent versioned storage, per-route resume and replay. Review reload, blocked storage, dialogue and mission isolation in play.

Parent on master: 23f31256ccae436ca7f7acdb02a847e499374c7e. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 10 checkpoint 2 — Vale escort and hold

V toggles Vale between holding position and escorting Wren in the square after meeting. Preserve scripted entrance cutoff, restore escort on restart, no save changes. Inspect crossing and spacing on hardware.

Parent on master: ab6179f2dcea713570482a10bf3530712e6f6345. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 10 checkpoint 1 — Contextual crew radio

C requests help in Crimson Dawn. Crew roles derive from live mission state, with no saved fields. Check radio overlap, subtitles, cooldown, pause and retry in play.

Parent on master: 8e438153a7c2c31a8138d3c548a72a2f403fe5c6. Owner authorized Stage 10–24 implementation and checkpoint pushes on master with current settings. Source review only. No tests, build, render or deployment. Stage 5 hardware and later runtime acceptance remain open.

## Stage 9 — optional fictional Sunrise Study (checkpoint 3)

- Added [Sunrise Study](src/interactions/sunriseStudy.js), a nine-piece art mosaic restoration challenge. A deterministic scramble is constructed from adjacent swaps, so reversing those moves can restore the original. Select two neighboring tiles to swap, compare with the reference, count swaps, reset without penalty, and record one session-only completion. No time limit, score, mission prerequisite, health or save changes. Completing any three of the six field notes makes the independent study available.
- [Study panel](src/ui/study.js) generates an original Art Deco sunrise/skyline/river canvas locally and uses nine visual crops, a full reference, accessible position labels, selection/focus feedback, mouse and modal keyboard controls (including numbers 1–9 and R). Reuses the existing social dialogue lifecycle: E opens when eligible, Tab/arrows move focus, Enter/E/Space select, Escape exits, blur pauses, exploration and awareness freeze during the modal. The original dialogue and Prism stay distinct; leaving mid-study retains board state until tour reset. No new music or external assets. A [quiet floor ring](src/rendering/studyMarker.js) and field-note status cue identify the optional study in the existing fictional gallery; ring has no collider and is hidden outside free exploration/gallery and while the modal is active.
- Existing environmental note, tour, door, NPC and Prism priority preserved. Study eligibility, completion and puzzle state are reset by the existing tour reset, absent from the mission save and not serialized. No changes to Crimson Dawn's own puzzle logic, training, character assets, dependency list or controls outside the optional modal. No Blender generation needed for this procedural art/UI checkpoint.
- **Verification:** reviewed current social/tour/main/mission/HUD source and focused changes; inspected the deterministic scramble definition and lifecycle by source review only. No tests, game build, rendered preview, performance measurement or deployment, at owner request. Verify reachability, note eligibility, marker appearance at all quality tiers, mouse and keyboard play, actual mosaic crop alignment, solve/reset/reopen, focus/blur/pointer lock and pause behavior, awareness freeze, HUD legibility, and no regression in original Prism, free tour, Training or Crimson Dawn. This completes bounded Stage 9 source implementation, not verified stealth/exploration acceptance.

## Stage 9 — optional environmental discoveries and feedback (checkpoint 2)

- Added [six original field notes](src/interactions/discoveries.js) linked to existing Meridian art/exhibits: square solar mosaic, exterior exhibition poster, atrium mosaic/chandelier, cast gold, first-series notes and founders’ seal. The first three are additional public-space interactions on their own floor, and the latter three enrich the existing exhibit inspections without replacing their original messages. Entries describe the fictional city’s original artwork, not security systems.
- [Tour](src/interactions/tour.js) keeps the original door and five directory/exhibit locations, ranges, interaction text and route-index progression. Existing door/directory/exhibit priority and the main loop's conversation/Prism priority are unchanged. Re-evaluate the interaction target from current player position when E is pressed. Notes can be collected in any order; repeat inspection displays the same note without incrementing the unique count.
- [Field note HUD](src/ui/discoveries.js) adds a compact count, completion text and seven-second title/text preview inside the existing exploration objective. Hidden in menu, pause, dialogue, training and Crimson Dawn; timer advances only during the existing exploration update. Session-only set resets with the existing tour reset, not serialized to localStorage. No score/unlock, mission prerequisite, new input, path or door changes, no new art/model/audio, no Blender or dependencies needed.
- **Verification:** source-reviewed the original art generators, walkable-area placement, tour, main loop and HUD/mission lifecycle; focused diffs only. No tests, game build, rendered preview, deployment or performance measurements, at owner request. Verify the three new inspection locations are reachable without conflicting NPC prompts, all six notes are obtainable and count exactly once, reinspection/expiry and pause/dialogue/resume, reset/mode isolation, UI legibility and original tour/mission interactions. Optional discoveries are not evidence of a complete stealth challenge.

## Stage 9 — fictional awareness foundation (checkpoint 1)

- Added [awareness state controller](src/cast/awareness.js), with calm, curious, startled (existing `alert`), and settling (existing `returning`) states plus a bounded normalized reaction value. It uses only the original free-exploration steward proximity and theatrical jump cues, holds the existing startle/settling interval, and builds/clears curiosity gradually. It does not model real security procedures, introduce new patrol patterns, surveillance, or punish the player.
- [Crowd integration](src/cast/crowd.js) advances the two existing steward reactions separately from the character render/pose cadence. Existing route, look, social prompt and facial-expression interfaces remain; the gradual settling can briefly extend a steward's idle/look gesture. Awareness is ephemeral, resets with crowd restart/respawn or non-exploration mode, and does not advance during pause or dialogue. Scripted crew in Crimson Dawn and Foundry drones are untouched.
- [Exploration HUD](src/ui/awareness.js) displays only the strongest active reaction inside the existing objective panel, with the steward name, textual state and a compact accessible meter. Hidden when calm, paused, in dialogue, training, a mission or menu. Retains original health/stamina native meter order, existing prompts and objective text. No new input, penalties, blocked doors, saves, audio, dependencies, models or Blender changes.
- **Verification:** source-reviewed existing player/crowd/tour, mission and menu lifecycle, the historical living-test expectations (not executed), HUD structure/style and focused diff. No tests, game build, runtime render, deployment or profiling by owner request. Verify legibility at normal/narrow/low-quality settings, startle/curiosity/settling transitions, pause/dialogue freezing, crowd-density and restart/reset behavior, and no HUD bleed or regression in Training or Crimson Dawn. This is a non-punitive game-state foundation, not a complete stealth challenge.

## Stage 8 — drone navigation and movement behavior (checkpoint 3)

- [Opponent controller](src/training/opponents.js) uses three cached 25×29 Foundry distance fields based on the existing archetype sizes. Neighbor enumeration is row/column bounded. A blocked or edge player cell maps to the nearest traversable grid cell for each type. Rebuild on a change of rounded target cell and invalidate on start. Existing continuous arena clearance and the authored Crimson Dawn gallery boundary remain the final movement gates. This is coarse navigation, not a general obstacle-avoidance/optimal routing guarantee.
- Distinct turn rates and orbit tendencies use the original configured travel speeds: responsive Scout, measured Standard and heavier turning Heavy. Orbit side persists rather than flipping on a sine wave; sustained severe obstruction permits a reversal. Blend approach/orbit/retreat directions and permit only overlap-reducing steps when a player or another drone is already inside the existing spacing buffer. Limit one movement step to .15 units (ordinary fixed-step movement stays below that cap). Direction and obstruction memory resets on start or movement-state entry as appropriate.
- Banking now follows movement relative to the existing facing direction, with bounded settling during Idle, Active, Engaging and Recovering. Preserve original 0.71-second charge, 0.58-second recovery, hit interruption, cooldown formulas, health, power, size, collider creation, projectile speed/aim, scoring, presets, encounter counts, mission timing, controls, and saves. Actual movement changes can affect visibility and difficulty; no balance improvement or identical playthrough timing is claimed. No asset or Blender regeneration needed.
- **Verification:** read the relevant opponent, combat, physics, facility, mission and render source; reviewed the focused diff only. No tests, game build, browser run, deployment or performance profiling by owner request. Confirm Foundry barrier routing, gallery clearance, overlap recovery, stationary target and visibility transitions, charge interruptions and defeat/retry/restart across all three difficulties and encounter sizes. Verify device cues, movement readability, difficulty and performance on hardware before treating Stage 8 as validated.

## Stage 8 — original equipment and drone model refinement (checkpoint 2)

- Updated [Blender equipment generator](tools/blender/equipment.py) and exported all three original device GLBs. Halo retains its compact three-pod cyan ring with beveled ceramic shells, Ripple its six copper/violet links with inset energy rails, and Eclipse its four-pod amber dual-ring silhouette with reinforced annular bands. Added original chamfered supports, graphite inserts, palladium collars, jewel bezels and small fitted fasteners. Preserve the grip and scene origin, original ring radii, original glow material names and forward tip coordinates. The model fits behind the existing emitter tip in each kit's local space.
- Blender 4.3.2 export completed: Halo 510,800 bytes (five material primitives), Ripple 830,440 (four), Eclipse 764,100 (five); 2,105,340 bytes total. Optional Draco unavailable; standard GLBs exported. No imported artwork or external dependencies.
- [Drone models](src/training/models.js) retain their original core, rotating ring, colors and archetype silhouettes. Scout receives thin swept-wing inlays, Standard receives four rotating inset hubs, Heavy receives reinforced faceplates and framed vent banks. Shared optical collars and service panels add material separation. Static visual pieces are grouped into merged geometries by archetype, material and moving parent, with an unmerged fallback. Per-drone accent and light materials, animated shell/spin hierarchy, existing charge arcs and update logic remain intact. No equipment mount/tip code, simulation hitbox, damage, timing, AI, mission, input, save, shader or audio edits.
- **Verification:** reviewed source, focused diff, historical Foundry captures and a standalone neutral Blender Workbench render of the three exported device GLBs; checked exported local extents against the existing forward tip coordinates. Drone geometry was source-reviewed only. No game tests, game build, browser preview, animation playback, deployment or performance measurements, by owner request. In-game appearance, emissive material compatibility, both shoulder mounts, hand/scene clipping, readability at all quality settings, merged geometry rendering and GPU cost remain unverified. Review all three drone states and device rotations in Training and Crimson Dawn when testing is authorized.

## Stage 8 — energy presentation and feedback (checkpoint 1)

- [Pooled combat effects](src/training/effects.js) distinguish Halo (focused cyan trace), Ripple (short violet wavelet) and Eclipse (wider amber impulse and expanding contact ring). Visual-only contact classification distinguishes a drone hit, scenery contact and an open-space endpoint; no changes to damage, timing, range, collision, scoring or actual projectile simulation. Red incoming orbs remain distinct, with a tapered optional trail; defeated drones disperse in a bounded ring and spark burst.
- Effect tier clamps Low/Medium/High/Ultra to a valid visual budget. Low keeps readable traces, contact rings and incoming orb cores without extra light, smoke, outer halo or secondary rings. High/Ultra retain eight effect slots, 32 orb meshes, 240 instanced fragments and 18 smoke sprites; additional pooled trace/ring meshes and state-only cue arcs add draw work that is **unmeasured**. The visual random stream is local and all pool visibility, counts and light reset between encounters.
- [Equipment and drone presentation](src/training/models.js) reads existing energy/recharge and drone state. Three progressive arcs mark the existing Engaging phase, interrupted when that state ends. Emission/reaction changes and a non-accumulating visual collapse offset only affect display. Original GLB assets, device mounts/tip coordinates, Wren rig, controls, opponent AI, presets and mission definitions retained. Blender regeneration unnecessary for this presentation-only checkpoint.
- Shared training and Crimson Dawn use the same effects/model integration from src/main.js. src/training/combat.js forwards optional presentation metadata only; combat and scoring lines unchanged. No dependencies, new downloaded assets, save or progression changes.
- **Verification:** reviewed source, Foundry historical aim/action/facility captures and focused diffs only. No game tests, builds, new browser/rendered previews, playthrough or performance profiling by owner request. Validate all device and drone tiers, contact/ring placement, restricted effects, readability, resize, restart/escape and both Training/Crimson Dawn when hardware verification is authorized.

## Stage 7 — civilian motion and tailored clothing (checkpoint 3)

- Added opt-in [civilian motion](src/cast/motion.js): path-distance-driven step phase, two-link sagittal leg pose with linear support travel, bounded swing/sole roll, posture blend, counter-swing, idle breathing/gaze, restrained conversational gestures and seated/desk arm variation. Crowd uses its existing accumulated travel and visible animation cadence; off-screen travel is discarded for visual phase. Foot placement approximates flat ground only; no collision or navigation changes.
- [Shared skeleton](src/player/crew.js) dispatches only unmasked civilian world poses to the new controller. Existing Wren/player, masked crew, combat, original portrait pose and frozen dialogue remain unchanged; seated positions retain the previous visual root height. Existing face controller and its rig are untouched.
- [Civilian Blender generator](tools/blender/citizen.py) subdivides garment surfaces with the original blended waist/knee/elbow joints, adds conforming shirt insert/lapels, folded collar and shaped tie, fitted pocket welts, hem clearance, sleeve/side seams and shoe details. Wardrobe shares the original twill for subtle fabric roughness/bump; no external textures or additional dependencies. The civilian GLB exported using Blender 4.3.2 (969,144 bytes, up from 693,916; one additional material primitive, 26 in total). Optional Draco unavailable; standard GLB export succeeded. Wren, rig.py, roster, physics, route and mission code unchanged.
- **Verification:** reviewed source and two standalone neutral Blender Workbench asset views (full body and jacket close-up), revised floating/clipping shirt, pockets and hem. No game tests, build, browser preview, animation playback or performance measurements, at owner request. Verify foot contact/turning, transitions and seated desk/chair clearance, clothing deformation, all variants, textures and rendering cost on hardware. The preview is a neutral asset render, not in-game evidence.

## Stage 7 — civilian faces and expressions (checkpoint 2)

- Reworked the original [civilian generator](tools/blender/citizen.py): connected sculpted face with recessed eyes, nasal bridge, cheek/jaw profile, lip contours, ears, fitted scalp, cropped/swept/long/bun hair variations, outlined glasses instead of opaque discs and original uniforms/insignia. Added civilian-only face, jaw, nose, eye, pupil, brow and mouth-corner joints; retained existing body-bone names and rest transforms. Shared rig.py and Wren GLB unchanged.
- Exported `public/assets/models/citizen.glb` using Blender 4.3.2 (693,916 bytes; 25 material primitives; optional Draco unavailable, ordinary GLB export succeeded). Original assets and pose/wardrobe conventions retained.
- [Civilian face controller](src/cast/face.js) uses five subtle face profiles, independent blink phase, gaze, jaw articulation, brow and smile movements with distance-based neutral fallback. [Wardrobe](src/cast/wardrobe.js) selects compatible hair, eye and skin-derived palettes and neutral portrait expressions. No face controller is attached to masked crew.
- Crowd uses existing animation cadence and moods. During exploration dialogue, only the selected civilian face advances; the existing frozen body, navigation, physics and dialogue panel are preserved. Each text line triggers finite approximate articulation rather than phoneme/lip sync; it settles while the reader chooses a response. No intentional gameplay, collision, controls, saves, audio or mission changes.
- **Verification:** source and historical reference images reviewed; generated asset exported and a standalone neutral swept-hair Blender Workbench preview inspected and revised for hairline fit and nose integration. No game tests, game build, browser render, playthrough or performance measurements, by owner request. Browser rig transforms, all hair/cap/glasses variants, close-up clipping, blink and speech poses, portrait and seated/work compatibility remain unverified. The preview is an asset view, not in-game footage.

## Stage 7 — Wren and movement (checkpoint 1)

- Updated `tools/blender/crew.py` and exported `public/assets/models/wren.glb` with Blender 4.3.2. Shared crew geometry includes reinforced shoulders, pocket hardware, rear harness details, gaiters, boot trim and mask inlays. Existing material names and joint layout retained. GLB grew from 1,601,484 to 1,724,868 bytes. Optional Draco library unavailable, standard uncompressed export completed.
- `src/player/crew.js` separates twill from harness weave and blends toward linear stance travel for Wren in exploration. Airborne exploration suspends the walk phase. No changes to collision, movement speed, camera, equipment mount, checkpoint schema or mission scripts.
- Owner requested no tests. No game build, render or playthrough. Foot drift reduction, skinning, portrait framing, shared crew colors and clipping remain unverified. Civilian face and expression work is recorded above.

## Stage 6 — environment pass

- Checkpoint 3 adds [bank interior detailing](src/environment/interiors.js) to existing lobby and gallery batches. Reception has lamps and paperwork. The boardroom and private offices have original river panoramas, wall trim and desk accessories. Storage has document boxes and maintenance has vents and pipes. Six display cases have brass detailing and exposed ingots carry a mint stamp on High and Ultra.
- No build, tests or new render at owner request. Historical captures and source reviewed. When verification resumes, check desk and counter spacing, print orientation, glass reflections, stamp placement, nearby crew and mission pickup visibility.

- Checkpoint 2 adds [Lantern terrace detailing](src/environment/terrace.js) and [shopfronts and street fittings](src/environment/streets.js). Ceramic fan tiles, a shallow coffee shelf, pendant trim, tabletop props and an awning frame the existing gathering area. Seven storefront bays use three shared procedural window designs. Street fixtures include tree grates, lamp trim, drains and crossing lines. Paper artwork and tree grates are hidden on Low.
- No tests or new renders for checkpoint 2 at owner request. Historical café capture and crew routes informed placement. Confirm clearance behind the crew, Prism visibility, floor surfaces, shopfront orientation and the briefing/selection camera framing when verification resumes.


- Added [Meridian architectural details](src/environment/meridian.js), solar inlays, entry trim, atrium pendants, gallery lighting and vault markings, plus [three skyline profiles](src/environment/skyline.js). Foundry adds service channels, overhead trays and lane wear. See [design direction](GAME_DESIGN.md).
- Revised generated surface normals and roughness, aligned window emission to the facade grid, separated lit windows from reflections, and adjusted sky, fog, bloom, key light, fill and shadow bias. New light pools are hidden on Low and Foundry wear is limited to High/Ultra.
- Changes target rendering only. No intentional changes to gameplay, controls, mission state, saves, collisions, dependencies, assets downloaded from third parties or packaging.
- **Untested by owner request.** Source and historical reference captures reviewed only. No Stage 6 build, browser run, rendered preview, functional tests or performance measurements. Visual quality, shader compatibility, clipping, load time and frame pacing are unverified.

## Stage 5 — verified work

- Checkpoint 1 fixed dialogue camera wall clipping and hardened version-1 checkpoint validation without migrating or deleting valid saves.
- Checkpoint 2: fresh locked install, `node tests/foundation.js` and `npm run build` passed. Existing physics and save checks include the recorded Stage 4 checkpoint, in-memory fallback and best score retention.
- Added `node tests/stage5-regression.js`; passes deterministic campaign routing, prerequisites, optional cutoffs, save/retry snapshot, scoring and best retention for all three levels; real Rapier energy-combat simulation tests all difficulty presets, actual aimed hit/recharge, completion, defeat, reset and collider cleanup.
- Existing `tests/foundation-browser.js` passed with an external Chromium 158 SwiftShader binary instead of installed Chrome (640×440): public exploration walk/crouch/pause/menu, training launch/device selection/shoulder swap/restart, Crimson Dawn launch/skip/Continue, corrupted checkpoint rejected after reload; no page/console errors. No new project dependencies.
- Added `tests/stage5-production-smoke.js`; built subdirectory smoke passed in Chromium 158 SwiftShader (640×440): relative assets, exploration, Crimson Dawn start/skip/Continue, no development QA object, no external requests or browser errors. Full iframe playthrough remains outstanding.
- Added `tests/frame-profile.js` plus [measured results and hardware instructions](docs/stage5/README.md). It measures frame callback gaps, synchronous render/player/physics/crowd times, draw calls and program count. The software run captured an exploration entry stall with 16 new shader programs, plus severe steady-state gaps with no new programs. Hardware profiling is necessary; do not assume these software numbers reflect the RTX 4050 or change simulation timing to hide them.
- No production gameplay edits in checkpoint 2, because the evidence does not isolate a safe hardware performance fix. No new gameplay content, assets, dependencies or publisher SDKs; historical evidence retained.

## Outstanding gate

- Standard hardware-accelerated Chrome is absent. Temporary software-browser copies of the three extended suites used 800×500, screenshot suppression, 3× explicit locator/function wait limits, and a 70 s process cap; original test files and historical captures remain unchanged. Mission-state reached the cap; exploration reached crouch but failed the fixed-time jump assertion; training launched Normal and aimed/fired but timed out waiting for the first opponent to clear (five shots had been spent, no score). These are unresolved browser results, not proven gameplay defects or passes; verify the original suites on hardware. Historical Stage 4 production completion (10,710 points, 12/12 required, 2/2 optional) is evidence for that earlier version only.
- Remaining limitations: foot sliding/clipping, simplified skyline, bloom and frame hitches, one short mission, text/synthesized dialogue. Long sessions, lower-end hardware, other browsers, real mobile, live HTTPS and publisher acceptance not verified. Publisher SDKs not implemented.

## Resume here

Stage 11 framework checkpoint is the current baseline. See the first entry for exact test evidence. Owner confirmed Sol/High for Stages 11/13 without routine approvals: finish production smoke, then implement and verify one original interconnected follow-up operation with the new catalog. Keep Dawn untouched and its v1 records usable. Continue to use existing trusted cloud checkout/authorized GitHub checkpoint writes. Full hardware traversal/combat, visuals/profiling, real-device/cross-browser alpha/beta, portal selection, SDK approval and deployment remain open. Preserve prior features, assets, audio behavior, historical captures and the read-only playbook.
