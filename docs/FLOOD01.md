# FLOOD01 - original campaign opening preview

Status: playable vertical slice on the PC-only track, not completed H27/H28 and not a full new campaign. The nine-chapter design in HEIST_CAMPAIGN_BIBLE.md remains the target. No Steam submission or web deployment.

Verified implementation recovery marker: [3fce35982bfe22cadbb5a8a30132d475061c2e0c](https://github.com/GlitchedPhoenix38/money-heist/commit/3fce35982bfe22cadbb5a8a30132d475061c2e0c).

## Existing source and scope

The owner's Windows checkout contained an uncommitted original Flood Dividend opening. This checkpoint retains that story and venue rather than replacing them: Nell's letter, Ivo's agreement, a supply delivery for an injured volunteer, Tamsin's dialogue, Ada's public-versus-crew pledge, the fictional practice stand, and a connected walk to the ferry landing. Chapter C02 is only its opening; the ending screen explicitly calls this a slice. No real security, robbery, or machinery procedures.

Introduced the preview as an independently saved desktop/dev-only route. Legacy Meridian, training and protected records are unchanged. The logical story graph and IndexedDB slot use their existing version 1 namespace; no incompatible save-schema change. Menu routing is lazy so loading the legacy game does not load the Flood renderer or merge the Rapier WASM into the initial bundle.

## Bounded improvements

- Keyboard-accessible choices, focus containment and Escape cancel/pause/resume, input interruption on focus/visibility/pointer-lock loss, and a guarded graphics-context failure message.
- Authored safe respawn near the current objective, height-aware interaction, delivered supplies restored visually from saved effects, and a visible moving fictional rehearsal indicator with a distinct stop cue.
- Save-in-progress/status messages, no repeated live-region text writes, PC dialog text scaling, and individual speaking animation.
- Both pledges remain distinct and determine the final preview promise; chapter transition does not go back to the main menu.

## Verification

Laptop development: actual rendered Chromium entry from the existing public legacy menu, keyboard W/A/S/D walking through the venue with real Rapier collision, E interactions and native keyboard Enter choices. Both public-first and crew-first routes passed, including early-stop rejection, modal Escape and Tab focus, pause/resume, multiple checkpoint reloads, delivered supply visual restoration, ferry transition and completed-state reload. No console/page errors. The browser test uses a fresh private context, Low graphics, a 1280 x 800 viewport, no QA teleportation and no user profile.

All 83 active regression scripts passed, including both logical authored paths, exact saved-state validation, duplicate-event recovery, isolated story mode and prior PC cinematic/PBR regressions. Locked Vite build passed; initial legacy bundle 1.123 MB, separate Rapier chunk 2.051 MB and lazy preview script 25.85 KB. Native Windows Electron production smoke passed the actual secure grandheist custom protocol, desktop-only preview menu, initial checkpoint save and reload, Escape pause and return to Meridian, using a hidden window and isolated temporary profile. The hidden-window full movement attempt timed out (frame cadence), so full native movement is not asserted; the complete two keyboard routes above were rendered in Chromium.

Windows x64 package produced by npm run package:steam in the checkout's desktop-dist folder. The package verifier passed Windows x64 PE, bundled DLLs and licenses, and byte-identical 20 production assets plus three desktop entry files inside app.asar. 73 package files; app.asar SHA256 `5588f91e8d9a1159f10c7cd63f73134ad25e84ddd1d74c23703ccc2f5f4de893`. Executable SHA256 `93b0598aee783d701c9de22f9c131e48d2093e68eb1587bec9eab8af2b3b2ea2`. Existing Play Game.bat selects this generated local candidate. Native production protocol was tested from the byte-identical source bundle with an isolated test profile, not the owner's actual installed save profile.

Full human acceptance, actual full-campaign pacing, real GPU profiling and complete H27/H28 scope remain open.

## Next development

Complete C01 according to the original design (four playable roles, meaningful cooperative rehearsal, optional tutorial mastery and cinematic continuity), then author the actual C02 customer hall/relief story without a disconnected menu mission. Preserve version 1 preview checkpoints; use an explicit compatible migration or separate protected namespace if the graph changes. Do not advertise the preview as the planned 35-minute chapter or publish on Steam.
