# FLOOD03 - Someone Else's Keys connected clinic

Status: a bounded playable C03 chapter slice on the Windows PC campaign, following Closing Bell without a menu reset. Not a claim that the complete H29 design, planned 35-minute pacing, full nine-chapter campaign or Steam submission is finished.

Verified implementation recovery marker: [b09ff552ec14bdcb4e3211de4c98327cd9c5982f](https://github.com/GlitchedPhoenix38/money-heist/commit/b09ff552ec14bdcb4e3211de4c98327cd9c5982f).

## What is playable

- The customer hall opens onto a physically walkable inclined civic passage and raised clinic, with original PBR architecture, three waiting bays, a meeting area and symbolic observation gallery. Actual Rapier ramp and rails, no real-world entry/security instructions.
- Sena challenges Nell's account of the situation. Listen separately to Director Lute and worker Birn, compare conflicting evidence without inventing facts, and persuade Mara and Eli to move together voluntarily. Wrong testimony or a refusal leaves the same checkpoint actionable.
- Decide whether Sena holds the shelter roster or Nell accepts personal responsibility. Match the three consenting groups to their stated needs. E/G opens assignments and I opens the roster. Incorrect shelter choices return to the current request.
- The eighteen authored people have unique stable IDs, six per group and explicit shelter locations. They travel as visible groups through the connected hall/ramp, not as another player-follow escort. Cal's C02 hearing support enables two concurrent groups; otherwise one team moves them sequentially. The convoy pauses with the game, waits if the player blocks the aisle, and verifies all 18 before proceeding. An interrupted arrival reload recreates the same unique itinerary; the verified checkpoint restores the exact eighteen shelter destinations.
- Hand over the lead to Ivo at the upper clinic; inspect a symbolic public-account display and report an original story discovery. The result remembers the initial public/crew pledge, Cal/Nell hearing and Sena/Nell roster responsibility.

## Protected progression

New campaign graph ID flood-dividend-clinic, version 3, independent storage slot. Exact earlier v1 and v2 graph definitions are retained. On a new empty slot, prefer validated v2 history; only if absent read v1. Deterministically replay the old events and reconstruct keys/revisions. Earlier slots are never written or cleared. The new graph supports all eight pledge/hearing/board combinations. Completed v2 results become C03 entry; completed v1 results remain C02 entry. Unknown/protected prior state is not treated as authentic.

Clinic identity and destinations are derived from stable authored IDs and the verified shelter-plan/count effects; transient walking progress is intentionally not durable, so a reload safely restarts an unfinished convoy with the same members instead of duplicating them.

## Verification scope

Unit coverage: all logical branches and previous graph generations, duplicate rejection, protected event validation, unique 18-person roster, six identities per group, exact shelter destination equality and deterministic one-/two-team convoy schedules. Browser coverage uses a disposable private context, public keyboard navigation and actual collision, invalid choice recovery, pause and reload, role handoff, persistent consequences and v1/v2 IndexedDB migration. No user save profile is inspected.

**Verified evidence:** All 83 active regression scripts pass, including eight exact graph branches and exhaustive earlier-version migrations. A fresh full public keyboard route walked C01 through the connected C02 ending and entered C03; the original occupancy table correctly blocked a straight-line test path. Corrected actual C03 browser routes from authentic completed v2 saves passed public/Cal/Sena and crew/Nell/Nell, including invalid testimony/refusal/assignment recovery, I/G and keyboard choices, pause/resume, physical ramp ascent to y=1.00, all 18 convoy arrivals (two-team ~22.06 authored simulation seconds; one-team ~32.60), clinic checkpoint reload, Ivo handoff/discovery and distinct saved result. Actual v1 migration and both v2 migrations left the old IndexedDB logical state exactly equal. The native production package smoke below tests initial checkpoint, not a full native C03 human run.

A separate High-preset actual rendered cold-restore fixture (shadows disabled to isolate the scene, not an RTX benchmark) compared each of the 18 actual model IDs/positions against the authored destination list on initial load and reload, all exact, no page/console errors. Screenshot in the local ignored .cache/flood03-clinic-high.png. No owner data or browser tabs accessed. All private headless test contexts closed and temporary native profiles cleaned.

Final Vite build passes: 1.123 MB legacy entry, separate 2.051 MB physics, 56.49 KB lazy Flood script. Windows x64 portable package generated and verified: 20 production assets and 3 desktop source files byte-identical in ASAR, bundled runtime/licenses, PE x64, 73 total files. ASAR SHA256 `76fb25327d489e3a4f4869cae70ebf3ddff9861fe04abe03136e03f4ce0432da`; EXE SHA256 `e687b20551e37e925f3ba470efe8e624d1f0a5fc85afd764be35cc7d7b962b94`. Actual packaged executable in a disposable copy with an isolated hidden-window test profile passed desktop menu, initial checkpoint save/reload, keyboard pause and legacy return. Existing Play Game.bat selects the new portable candidate. FLOOD01 and FLOOD02 portable folders are retained. Production output remains byte-identical after the DEV-only cold-restore diagnostic.

## Next

C04 is a separately scoped future chapter about Ada's public account and a voluntary medical release. Preserve C03 roster authority, prior hearing and pledge facts, clinic identities and all protected save generations. Full planned C03 cinematics/pacing, representative RTX profiling, full native movement and human acceptance remain open. No Steam or web submission.
