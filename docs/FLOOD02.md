# FLOOD02 - Closing Bell connected campaign slice

The original PC-only Flood Dividend preview continues beyond the ferry opening into a walkable customer hall and an authored Closing Bell conclusion. This is a bounded interactive C02 slice, not a claim that every H27/H28 design requirement or the planned 30-minute pacing is complete. No Steam submission or public web deployment.

Verified implementation recovery marker: [8f75e4acf2e36fee6d90cbfacf5d4aee8abe3bb5](https://github.com/GlitchedPhoenix38/money-heist/commit/8f75e4acf2e36fee6d90cbfacf5d4aee8abe3bb5).

## Continuity and distinct gameplay

- An actual connected club, ferry landing, gangway, public arcade and customer hall; no mission menu reset. Original procedural geometry, PBR assets, warm interior lighting and physical collision. Fictional flood boundary closes only after the rescue interaction.
- Switch from Nell to Tamsin on disembarking. Find separated Omi and Sena, escort them together into the hall, and wait until both catch up. Their movement is directed by the player and respects authored scenery clearance.
- Brace the fictional exhibition display with a sustained interaction. Releasing, moving out of reach or pausing safely resets the partial effort; click-to-toggle is available alongside hold E. A rotating/tilting display and stop cues make this a visibly different activity.
- The room contains eighteen accounted occupants (six claimants, six night-shift workers, six visitors and staff); the player verifies the three witness groups and can correct a wrong count without changing the checkpoint.
- Hand off from Tamsin to Nell; choose Cal's public explanation or Nell's honest account. The earlier public-first or crew-first pledge is explicitly reflected in the hearing and ending. Both hearing paths preserve all eighteen occupants. Gameplay is about cooperation and personal responsibility, no real-world criminal techniques.

## Save compatibility

The v1 preview graph is retained unchanged as a read-only migration source. The new graph has a distinct campaign ID and version 2 slot. Only when the new slot is empty, validated prior events are deterministically replayed into its namespace and new event keys are constructed; the old generation is never modified or cleared. A completed v1 ferry preview resumes at the C02 delegation beat as Tamsin. A protected previous generation is session-only. Unknown or invalid old states are not trusted. The legacy Meridian data is unchanged.

## Verification

All four logical pledge/speaker combinations, every v1 checkpoint (including pending results and final result), duplicate event rejection and exact state validation are exercised by flood-dividend-regression.js. Browser path tests use disposable private contexts, actual public menu, WASD through physical Rapier scenery, E/Enter interactions, supply/checkpoint reloads, escort, interrupted brace and headcount recovery, crew handoff, both hearing paths and ending reload. The browser migration test creates a genuine v1 completed IndexedDB save and verifies that the old state remains intact after entering v2.

Both actual keyboard routes passed: public-first / Cal and crew-first / Nell, with Tamsin visibly remaining in the hall after the handoff and the saved pledge/hearing repeated upon ending reload. No QA teleportation. Early brace release and Escape interruption are retryable; wrong count is rejected; the verified count of 18 is saved in the logical outcome; individual per-person state is a later systems requirement. The prior v1 slot remained byte-equivalent in logical state in a real IndexedDB browser context. All 83 active regression scripts passed. Vite build passed with separate 1.123 MB legacy entry, 2.051 MB physics chunk and 38.61 KB lazy Flood chapter script.

Windows standalone package rebuilt and verified: x64 PE, bundled runtime and licenses, 20 production assets and 3 desktop files byte-identical in app.asar, 73 portable files total. Package ASAR SHA256 `b89350fd3ed4830f5489a4988e53a15af68c8fb574d1778d67ddfad0a5021509`; executable SHA256 `cc49504665ba5101c6b39cfe9dad3e8fc5c79b4c4b9aa95c99318fafc517a881`. Previous FLOOD01 generated portable folder preserved separately (no old save deletion). The checkout's Play Game.bat selects the new candidate.

The actual packaged Windows executable was also launched in a disposable copy with only the ASAR's window/profile test harness changed. Native desktop menu, first saved checkpoint, reload Continue, Escape pause and return to legacy passed without console/page errors; the original package and owner profile were untouched. This does not establish full native C02 movement or RTX timing.

## Next

No claim of a finished campaign: C01's complete design, C02's planned cinematics/pacing and broader occupancy behavior remain open. The next separately scoped sequence is the C03 clinic and shift meeting: negotiated shelter, accountable convoy and the original night-shift discovery. Preserve existing C01/C02 choices and v1/v2 protected saves, maintain continuous narrative, do not invent real criminal methods, and use separate checkpoints for new graph versions. Physical full native game movement, full human story acceptance and representative RTX performance remain open.
