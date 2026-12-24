# The Grand Heist — development roadmap

## Recorded milestones
| Stage | Recorded scope | Gameplay commit |
| --- | --- | --- |
| 1 | Playable third-person foundation, Meridian city and tour | 498c50a6 |
| 2 | Populated Meridian, Lantern crew, conversations and Prism | c596131e |
| 3 | Foundry training, energy devices and drone encounters | ecaa867e |
| 4 | Operation Crimson Dawn from briefing to extraction | 87cd9267 |

Stage 4 is the latest recorded milestone. See [DEVELOPMENT_REPORT.md](DEVELOPMENT_REPORT.md) for historical results and limitations. The preceding stage reports are in docs/. Recorded completion means the previous developer delivered that stage, not that all functionality has been independently retested.

## Current and proposed stages

The owner resumed testing and development on 2026-12-24. Stage 5 hardware verification is still outstanding in the current software-only environment. Stage 6 environment, Stage 7 character, Stage 8 fictional combat and Stage 9 exploration checkpoints are implemented in source and recorded in [project status](PROJECT_STATUS.md); full in-game and visual acceptance remains outstanding. Stages 10–20 have source checkpoints with partial scope. The original field campaign remains in exploration, separate from the operation dossier. Stage 11 now has a definition-driven catalog/runtime with independent save records; Stage 13 has a second interconnected original operation (Lantern Echo), unlocked by completing Crimson Dawn. Full traversal, combat, story and visual acceptance remain open. Crew support covers radio guidance and Vale escort control. The two street rooms extend Meridian. Stage 12 now also includes Aster Court beyond the old west boundary (House of Hours), and Dawnwater Walk beyond the old east boundary (reflection basin and Glassleaf Pavilion). Both add optional lore interactions distinct from the campaign or journal. Hardware acceptance is deferred by the owner. Archive stamps unlock story material. Audio changes cover mixing only. No claims of complete world expansion, full crew abilities, audio compliance, mobile compatibility or measured speedup.

Stages 14 and 18 now also include persistent local personal records for the Meridian relay and Foundry training/survival, with independent difficulty/count categories. Stages 21–24 have preparation work and partial verification. Nine deterministic regression scripts, focused touch input and progression UI tests, a production build and local candidate archive validation have passed; software Chromium verified production smoke, split field/Study and survival integration, checkpoint fixtures, replay record transitions and corrupted-settings recovery. See [project status](PROJECT_STATUS.md) for exact tested commits and outstanding checks. Alpha and beta completion, hardware profiling, real-device testing, SDK integration and release remain open. No portal selected or deployed. Stage titles, scope and sequencing may change after owner feedback or technical findings. A general request to continue permits routine baseline review and planning; major feature scope and remote writes still follow AGENTS.md.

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

## Stage 5 candidate scope
Before changing gameplay: reproduce existing build/tests; inspect actual play; identify high-impact verified issues; agree scope. Acceptance: applicable exploration, training and Crimson Dawn checks pass, save/retry behavior remains compatible, visual changes are inspected, performance claims use comparable measurements, and unresolved gaps are reported. Keep an authorized reversible milestone checkpoint.

For every stage: preserve existing work, choose bounded acceptance criteria, validate relevant changes, document results in PROJECT_STATUS.md and create an authorized checkpoint. Do not claim proposed features, results or publisher approval as completed. No fixed dates or release guarantees.
