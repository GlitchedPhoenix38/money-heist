# The Grand Heist — development roadmap

## Current planning reference · P1

[Master plan and audit](HEIST_MASTER_PLAN.md) · [Ordered stages](HEIST_STAGE_ROADMAP.md) · [Live status](PROJECT_STATUS.md)

Stage 72 is the latest implemented milestone. The last approved Meridian work covered the continuous overhaul and subsequent tutorial, visual and mobile refinements through Stage 72. The owner requested a planning-only replacement direction. P1 proposes 44 stages in 16 phases. No H stage has started. After owner acceptance begin H01, campaign boundary and save inventory. H26 is the playable proof before chapter production. H44 is a private release review.

---

## Legacy development record

All earlier "active" and "next" wording below is historical. See [archived status](docs/history/PROJECT_STATUS_STAGE72.md) for later stages.

## Historical direction — Stages 25–50

The owner approved the expanded original story campaign on 2026-12-25. The canonical [campaign expansion workflow](CAMPAIGN_EXPANSION.md) defines the 26 planned stages, twelve-operation target, dependencies, acceptance gates and Stage 25.1 entry point. **Stages 51–52 owner-requested PixelFX cinematic, objective and results visual polish delivered; campaign variety redesign requested next.** then earlier campaign history: **Stage 25 bounded implementation and Stage 26 bounded playable crew, role insights and opt-in mission perspective foundation delivered; Stage 27 bounded Lantern safehouse and Stage 28 branching dialogue and Stage 29 civilian dialogue and Stage 30 coordinator link and Stage 31 bounded alternate echo trails and Stage 32 earned rewards/loadouts and Stage 33 original lattice and Stage 34 bounded action remix and Stage 35 third operation Silent Vault delivered; Stage 36 fourth operation Phantom Express delivered; Stage 37 fifth operation Masquerade delivered; Stage 38 sixth operation Glass Empire delivered; Stage 39 seventh operation Below Meridian delivered; Stage 40 eighth operation Broken Allegiance and Copper Works delivered; Stage 41 ninth operation Black Tide delivered; Stage 42 tenth operation Architect delivered; Stage 43 eleventh operation Eclipse delivered; Stage 44 twelfth operation Final Heist delivered; Stage 45 archive and replay outcomes delivered; Stage 46 bounded cinematic polish delivered; Stage 47 bounded structural performance delivered; Stage 48 bounded campaign integration delivered; Stage 49 bounded publishing readiness and security patch delivered; Stage 50 development candidate consolidated; release acceptance open.** Stable phase IDs, checkpoint validation, entry/exit cinematic lifecycle and opt-in choice state passed deterministic/build/package checks; rendered smoke blocked by missing Chromium. Stages 25–26 acceptance is partial; Stages 27–50 have bounded implementation/consolidation evidence; actual release acceptance remains pending. Earlier Stage 1–24 implementation and acceptance evidence below remains valid. Hardware, mobile, human playtesting, audio-policy and publisher/release gates remain open. The existing Vercel non-commercial playtest is live; this is not release acceptance.

| Stages | Planned phase |
| --- | --- |
| 25–30 | Mission architecture, playable crew, safehouse, branching dialogue, civilian safety/negotiation, outside radio coordinator |
| 31–34 | Stealth, progression/rewards, logical puzzles, stylized action |
| 35–44 | Ten original additional operations (twelve total including the existing two) |
| 45–46 | Multiple endings, replayability and cinematic polish |
| 47–50 | Measured optimization, acceptance, portal readiness, release candidate |

No voiceover or audio redesign in this expansion. [VERSION_HISTORY.md](VERSION_HISTORY.md) tracks verified stage recovery commits; push all coherent verified checkpoints without routine permission and preserve progress before usage limits. See the workflow for stage-level details and safeguards.

## Recorded milestones
| Stage | Recorded scope | Gameplay commit |
| --- | --- | --- |
| 1 | Playable third-person foundation, Meridian city and tour | 498c50a6 |
| 2 | Populated Meridian, Lantern crew, conversations and Prism | c596131e |
| 3 | Foundry training, energy devices and drone encounters | ecaa867e |
| 4 | Operation Crimson Dawn from briefing to extraction | 87cd9267 |

Stage 4 is the latest historical numbered milestone in this table, not the current development head. See [DEVELOPMENT_REPORT.md](DEVELOPMENT_REPORT.md) for historical results and limitations. The preceding stage reports are in docs/. Recorded completion means the previous developer delivered that stage, not that all functionality has been independently retested.

## Current and proposed stages

The owner resumed testing and development on 2026-12-24. Stage 5 hardware verification is still outstanding in the current software-only environment. Stage 6 environment, Stage 7 character, Stage 8 fictional combat and Stage 9 exploration checkpoints are implemented in source and recorded in [project status](PROJECT_STATUS.md); full in-game and visual acceptance remains outstanding. Stages 10–20 have source checkpoints with partial scope. The original field campaign remains in exploration, separate from the operation dossier. Stage 11 now has a definition-driven catalog/runtime with independent save records; Stage 13 has a second interconnected original operation (Lantern Echo), unlocked by completing Crimson Dawn. Full traversal, combat, story and visual acceptance remain open. Crew support covers radio guidance and Vale escort control. The two street rooms extend Meridian. Stage 12 now also includes Aster Court beyond the old west boundary (House of Hours), and Dawnwater Walk beyond the old east boundary (reflection basin and Glassleaf Pavilion). Both add optional lore interactions distinct from the campaign or journal. Hardware acceptance is deferred by the owner. Archive stamps unlock story material. Audio changes cover mixing only. No claims of complete world expansion, full crew abilities, audio compliance, mobile compatibility or measured speedup.

Stages 14 and 18 now also include persistent local personal records for the Meridian relay and Foundry training/survival, with independent difficulty/count categories. Stages 21–24 have preparation work and partial verification. Ten deterministic regression scripts, focused touch input and progression UI tests, a production build and local candidate archive validation have passed; software Chromium verified production smoke, split field/Study and survival integration, checkpoint fixtures, replay record transitions and corrupted-settings recovery. See [project status](PROJECT_STATUS.md) for exact tested commits and outstanding checks. Alpha and beta completion, hardware profiling, real-device testing, SDK integration and release remain open. No game portal selected or integrated; a later Vercel non-commercial playtest exists (see active direction above). Stage titles, scope and sequencing may change after owner feedback or technical findings. A general request to continue permits routine baseline review and planning; major feature scope and remote writes still follow AGENTS.md.

| Stage | Milestone | Outcome / acceptance direction |
| --- | --- | --- |
| 5 | Foundation upgrade | Reproduce Stage 4, fix verified movement, collision, camera and stability issues; preserve mission, training and exploration regressions. |
| 6 | Graphics overhaul | Improve original environments, textures, materials, lighting and shadows; inspect rendered scenes and measure performance. |
| 7 | Character overhaul | Improve original character models, clothing, expression and animation; check silhouette, rigging and clipping. |
| 8 | Combat overhaul | Refine fictional energy combat, enemy behavior and equipment; test balance, controls and failure/retry. |
| 9 | Stealth and exploration | Add fictional detection and alternate exploration mechanics; test understandable feedback and routes. |
| 10 | Crew system | Companion AI, distinct abilities and team interactions; test behavior and reset. |
| 11 | Mission framework | Reusable mission selection, staging, objectives and checkpoints; preserve Crimson Dawn and old saves. |
| 12 | World expansion | Distinct original districts, interiors and locations; validate traversal, collision and performance. |
| 13 | Story campaign | Multiple original interconnected missions; test complete progression, replay and checkpoint recovery. |
| 14 | Progression system | Upgrades, rewards, unlockables and achievements; test balance and save migration. |
| 15 | Cinematic overhaul | Original cinematic direction, cutscenes and storytelling; verify skips, continuity and accessibility. |
| 16 | UI/UX overhaul | Main menu, HUD, mission selection and settings; inspect actual interfaces and controls. |
| 17 | Audio overhaul | Environmental effects and dialogue under the owner's confirmed audio policy; verify mute, levels and lifecycle. |
| 18 | Additional modes | Replayable challenges, time trials and survival simulations; test scoring and reset. |
| 19 | Mobile support | If approved, landscape touch controls and responsive layout tested on real target devices. |
| 20 | Performance optimization | Profile load times, frame pacing and resource usage; compare like-for-like and test weaker hardware. |
| 21 | Alpha testing | End-to-end checks, regression testing and prioritized defect fixes. |
| 22 | Beta testing | Feedback, balance and cross-browser/device compatibility with explicit test evidence. |
| 23 | Publishing integration | Confirm selected portals and their current requirements; implement applicable SDKs only when authorized. |
| 24 | Final release | Verify release build, licenses, save behavior, host readiness and approved deployment. |

## Handoff status — 2026-12-25

The owner authorized autonomous continuation on master; historical results and current bounded checks are distinguished below. [PROJECT_STATUS.md](PROJECT_STATUS.md) and [HANDOFF.md](HANDOFF.md) are the authoritative evidence and next steps. Latest production source checkpoint: `b781a599253cb20a01b2c5c33c44519a376d8ae7`; later verified test/docs checkpoints are on master. Fetch actual latest HEAD and read the current resume point. “Verified” here means only the stated bounded checks; none of these entries certifies hardware, final stage acceptance or release.

| Stage | State at transfer | Remaining acceptance / next work |
| --- | --- | --- |
| 5 | Foundation fixes and regression/production smoke verified | Original extended gameplay suites on hardware; real frame profile, complete playthroughs |
| 6 | Environment detailing implemented; some integrated Low renders | Full visual, lighting, quality-tier and GPU performance review |
| 7 | Models, rig/face/wardrobe/motion source and assets | Actual game motion, clipping, variants, portraits and hardware review |
| 8 | Fictional devices/drone combat improved; simulation tests and functional public-input story/survival victories on representative difficulties | Human balance, all-count/difficulty coverage, rendered visuals |
| 9 | Awareness, notes, Sunrise Study; logic and focused fixtures pass | Continuous public exploration and visual/interaction acceptance |
| 10 | Explicit escort gating fixed; real game public V/H, cutoff, retry/restart, cooldown, puzzle and save isolation passed at placement checkpoints with renderer submissions suppressed; ten regressions/build/package passed | Full rendered traversal and hardware acceptance; no new crew abilities claimed |
| 11 | Reusable operation framework and save/catalog regression; both functional Easy story routes verified, selection and records preserved | Full rendered lifecycle/hardware and human unseeded campaign |
| 12 | Bounded two-district expansion and continuity checkpoint finished; actual software-render modes and static-route test passed | Dynamic from-spawn traversal, crowds/camera, quality tiers, GPU profiling; do not recreate districts |
| 13 | Lantern Echo and six targeted fixtures, followed by both continuous functional Easy story victories and saved results | Full rendered real-time story/other difficulties; broader campaign scope only if approved |
| 14 | Stamps/unlock commentary and persistent personal records; focused data/UI checks and actual mission/relay/survival best persistence | Wider progression scope only if approved, human balance and full runtime acceptance |
| 15 | Director contract for both operations verified for normal/reduced motion and skips | Natural rendered playback and scene framing on hardware |
| 16 | Menu rebuild focus, mission puzzle keyboard/modal/labels and short-screen caption/puzzle sizing fixed; desktop/landscape DOM, dossier/records and actual input fixture pass | Full rendered/UI accessibility and real-device acceptance |
| 17 | Native WebAudio master/channel mute and levels, pause/resume, blur fixture, settings and standalone events verified through real game controls (muted functional browser) | Listening quality and real hardware/OS lifecycle; confirm audio policy before redesign |
| 18 | Category records; genuine functional-browser three-wave one-drone survival clears Easy 1,335, Normal/Hard 1,410 pts and persisted categories; continuous five-inspection functional relay victory (88.2 s), Normal/Hard three-drone waves (8,580/8,730 pts) and persisted categories | Other encounter counts, rendered/hardware controls and human balance |
| 19 | Mission touch parity; unavailable Vale hidden, held movement retained, Focus/Radio/Aim/Pulse multitouch/cancellation and actual emulated game controls pass | Real phone/tablet, safe area, performance and hybrid device acceptance |
| 20 | Reduced repeated HUD/marker work | Comparable measured GPU/load/frame pacing, weaker hardware; no speedup claim |
| 21 | Regression/settings recovery; genuine continuous functional Easy victories: Crimson Dawn (12/12, 2/2, 8,935/S) and Lantern Echo (10/10, 2/2, 5,635/S, prerequisite unlock fixture), best persistence, draw suppression after initial load | Remaining mode/difficulty checks, full rendered alpha matrix/hardware acceptance |
| 22 | Scroll/pointer recovery and short-screen fixes; Stage 22 stale native-fullscreen checkbox reproduced/fixed with real browser DOM test, build and smoke | Full beta, user feedback, real cross-browser/device and OS fullscreen acceptance |
| 23 | Standalone lifecycle and actual packaged cross-origin local sandboxed iframe contract (nested path, pointer lock, checkpoint reload) verified; no publisher integration | Owner portal choice and authorization, current requirements, applicable SDK |
| 24 | Local candidate: build/archive integrity, local relative entrypoints and lazy chunks, corruption/atomic replacement regression, bundled license byte checks and actual local packaged iframe smoke | Full release QA, rights/release acceptance, approved host, explicit release/deploy approval |

## Stage 5 candidate scope
Before changing gameplay: reproduce existing build/tests; inspect actual play; identify high-impact verified issues; agree scope. Acceptance: applicable exploration, training and Crimson Dawn checks pass, save/retry behavior remains compatible, visual changes are inspected, performance claims use comparable measurements, and unresolved gaps are reported. Keep an authorized reversible milestone checkpoint.

For every stage: preserve existing work, choose bounded acceptance criteria, validate relevant changes, document results in PROJECT_STATUS.md and create an authorized checkpoint. Do not claim proposed features, results or publisher approval as completed. No fixed dates or release guarantees.

## Continuous story overhaul (Stages 53–65)

See [CAMPAIGN_REDESIGN.md](CAMPAIGN_REDESIGN.md). Stage 53 implements the continuous Story Mode and audits actual repeated patterns; subsequent stages replace them with distinct playable mechanics across the existing chapters. No unrelated new missions.
