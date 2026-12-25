# The Grand Heist — design baseline

## Proposed primary campaign · The Flood Dividend

[Campaign bible](HEIST_CAMPAIGN_BIBLE.md) and [master plan](HEIST_MASTER_PLAN.md) govern the new design proposal. The player follows four original protagonists through a single night at a flooded reserve bank. Nine linked chapters take the crew from recruitment through a playable departure and a union-hall epilogue. The pressure comes from promises, a finite power supply and the people still waiting for the lift.

The visual direction uses working civic architecture, oxidized copper, warm paper and river light. Crew roles, room occupancy, choices and access persist. Full text dialogue, non-lethal completion and touch parity are design requirements. Target pacing, presentation and performance await validation. Franchise elements need clearance. See the bible's rights gate.

## Implemented legacy game and historical proposals

H01 preserves the Stage 72 experience behind a new startup boundary. The notes below concern Meridian and earlier plans. Preserve that content as a separate legacy experience during any approved migration.

## Established identity (Stage 4)
Original stylized, third-person, single-player sci-fi/fantasy heist adventure set in Meridian City. The playable character Wren and the crew (Vale, Lumen, Rook and Sable) recover a lost sunrise from the city's dream archive. The title in the game is The Grand Heist; money-heist is the repository name. The actual game's artwork, story, characters and locations govern the identity; do not import unrelated franchise material.

### Existing gameplay
- Free exploration: third-person traversal, stamina, doors, interiors, cast conversations and Prism.
- Training: the Foundry simulation with Scout, Standard and Heavy drones; Halo, Ripple and Eclipse fictional energy devices; adjustable difficulty and encounter size, health, charge and scores.
- Operation Crimson Dawn: cinematic briefing, exploration and puzzle objectives, fragment collection, drone encounter and finale. Three difficulty levels, optional timed/collectible goals, results, rating and replay.
- Checkpoints at objective boundaries; unfinished puzzles/encounters restart on retry. Local settings and personal best persist when browser storage is available. Training scores do not carry into exploration.
- Current input is keyboard and mouse, including pointer-lock or mouse-drag fallback. Graphics, resolution, shadows, crowd density, sensitivity, effects, shake, subtitles, objective guidance and audio levels are configurable.

### Art and technical baseline
Original procedural city/interiors, original script-generated Blender models and Three.js presentation. See [ASSET_LICENSES.md](ASSET_LICENSES.md), [Stage 4 screenshots](docs/stage4/) and [README](README.md). Skippable in-engine cinematics with subtitles, portraits and synthesized audio. Current supported target is desktop WebGL 2, with static hosting and iframe testing recorded; this is not evidence of mobile or publisher readiness.

## Stage 6 environment direction

Use the original [square](docs/outside.jpg), [atrium](docs/atrium.jpg), [gallery](docs/vault.jpg), [Foundry](docs/stage3/facility.jpg) and [sunrise](docs/stage4/sunrise.jpg) as the pre-change references. The bank's chevrons and the lost sunrise connect the entrance, atrium and vault. Frame Wren against an open central aisle, with a radial stone and brass motif at the threshold and below the chandelier. Reserve bright highlights for architectural fixtures and keep the mission pickups legible. At dawn, separate the tower crowns against warm haze. The Foundry retains cold light, painted metal and directional wear.

Keep existing signs, HUD hierarchy, controls, camera movement and shot timing. No new motion, external imagery or web fonts. Low graphics skips the new additive light pools. High and Ultra add training-lane scuffs. Desktop WebGL 2 remains the target. Retain scalable details for smaller screens without implying mobile support.

### Lantern and surrounding streets

Use the [original Lantern composition](docs/lantern.jpg) and the [crew briefing](docs/stage4/briefing.jpg) as references. Keep crew faces, the café sign and the colored Prism tiles as the focal points. Use garnet ceramic, walnut, brass and coffee service details around the edges. Across the crossing, vary the shop interiors with books, foliage and framed skyline art. Keep the pavement clear and preserve the existing cameras, dialogue, controls and street boundaries.

### Bank interiors

Use the [atrium](docs/atrium.jpg), [boardroom](docs/office.jpg) and [display case](docs/gold.jpg) captures for sightlines. Keep reception signage and the centre aisle clear. Pair a warm tram viaduct print with its cool river counterpart in the opposite office. Restrict small items to existing wall, cabinet and desk surfaces. Distinguish maintenance from storage through materials and equipment. Reserve the finest mint stamp for High and Ultra, with the existing mission rings and prompts carrying the interaction cues.

### Stage 7 character direction

Use the [menu portrait](docs/stage4/menu.jpg), [crew briefing](docs/stage4/crew.jpg) and [Foundry aiming view](docs/stage3/aim.jpg) for silhouette and scale. Preserve the angular masked face, crimson hood, shoulder line and rear V. Layer darker reinforcement and narrow metal accents around existing shapes. Retain crew palette variation, hand pivots and equipment clearance. The player’s stance should follow actual travel, with no change to simulation speed.

Civilian faces retain Meridian's stylized proportions and original tailored uniforms. Use a connected cheek and nasal profile, deliberate hairline silhouettes, subtle skin-derived lips and socket tones, clear eye shapes and open spectacle rims. Vary cranial and jaw proportions without changing body scale or the original crew's masks. Close conversations use restrained blinks, expression and brief non-lip-synced speech motion; distant civilians remain neutral. Keep the existing portrait framing and dialogue freeze, and preserve the original color hierarchy and crew focal silhouettes. The existing city and dialogue captures inform scale and composition; visual confirmation in-game remains deferred.

For civilian body movement, favor a relaxed distance-driven walk, stable stance and natural pauses over exaggerated motion. Preserve the authored bench and desk positions, use small gestures and head movement, and avoid modifying masked crew cinematics or playable movement in this pass. Tailored wool, curved lapel edges, a close-fitting shirt and tie, subtle seam and sole detail should read as quieter silhouettes against the crew's costumes. Geometry is shared and local cloth maps keep the presentation self-contained; in-game motion and material review is outstanding.

## Stage 8 combat presentation

Use the [Foundry aim](docs/stage3/aim.jpg), [action](docs/stage3/action.jpg) and [facility](docs/stage3/facility.jpg) captures for silhouette, readability and lighting. Preserve the original kinetic jewelry designs, cyan/ultraviolet/amber device palettes, bright red incoming orbs and three drone silhouettes. Halo reads as a narrow focused trace, Ripple as a short moving wavelet and Eclipse as a wider amber impulse with a broader expanding contact ring. Open-space endpoints should not produce false contact sparks. Drone charge arcs visualize the existing state rather than changing its duration, and equipment brightness reflects existing recharge. Keep essential cues legible on Low effects without decorative bloom or extra camera motion. Original controls, timing, hitboxes, scoring, balance, mission cues and audio remain unchanged; hardware/visual validation is still outstanding.

### Equipment and drone silhouette detailing

Refine Halo with three compact ceramic pods and a cyan jewel, Ripple with six copper links and violet rails, and Eclipse with a reinforced graphite dual ring, four armored pods and amber jewel. Keep their original ring scale, wrist-side grip, pivot, emitter clearance and animation interface. Use original metal, ceramic and inset energy surfaces rather than external weapon designs. Scout keeps its thin swept silhouette, Standard its four revolving pods with circular hubs, and Heavy its broad armored shoulders with framed vents. Optical collars and restrained silver accents should support, not overpower, the existing colored core and red charge cues. Preserve their hitboxes and all combat state/timing. The standalone equipment preview is not evidence of in-game lighting or mounting; drone geometry remains unverified in-game.

### Drone movement behavior

Scout turns more responsively, Standard uses a measured orbit and Heavy changes course more deliberately. Preserve the existing simulation sizes, speed presets, charge and recovery timings, and red charging cues. Drones ease toward a neutral bank while preparing or recovering; the direction of lean follows actual lateral movement. Prefer coherent movement around the Foundry's original barriers and use the authored gallery boundary; preserve the existing separation buffers and permit an already-overlapping drone to move clear. No additional moves, attacks, weapons, difficulty levels or mission content in this pass. Effective difficulty, route behavior and visual transitions require in-game review.

## Stage 9 stealth and exploration direction

The first checkpoint is a non-punitive fictional social-awareness foundation. Existing Meridian stewards react to the previously authored theatrical cues; use calm, curious, startled and settling as readable states, with a restrained amber, rose and muted teal indicator attached to the exploration objective. Text carries state meaning independently of color, and the HUD is absent when no reaction is active. Preserve the original prompt and character gestures, avoid camera shake or extra sound, and keep awareness separate from mission completion, combat, route access, health, scoring and persistent saves. Future optional exploration interactions should relate to the dream-archive fiction, without modeling real-world security procedures. In-game validation is deferred.

### Optional field notes

Reward close inspection of Meridian's original art with six short observations: the square sun mosaic, exterior exhibition poster, atrium rings, gold ingots, first-issue banknotes and founders’ seal. Connect the sun/chevron motif across existing objects, without adding clues that alter Crimson Dawn or changing its story. The player inspects with the existing E action in free exploration. Notes are optional, unique within a tour session and readable again at the landmark. Display a quiet gold count and a brief note preview within the objective block, with text indicating completion. Keep existing doors, tour prompts, conversation and Prism priority, and all mission/save/scoring behavior. No new art assets or real-world security detail; reachability and visual layout remain unverified.

### Sunrise Study

The fictional gallery hosts an optional nine-tile sunrise artwork restoration after any three field notes are recorded. Pair neighboring tiles to reconstruct the reference, rather than repeat the existing Prism or rotate the mission's light engine. Original dark enamel, brass rays, distant skyline and river imagery echo Meridian’s architectural motifs; use a restrained gallery floor ring and the existing field-note HUD for access. The study uses the existing dialogue freeze and input conventions, no timer or penalties, and no effect on mission completion, access, health, points or persistent saves. Progress and completion last only for the exploration session. The art and layout are not yet inspected in-game.

### Stage 14/18 replay records

Extend the existing replay modes without altering challenge rules. The Meridian relay stores a finished fastest time in the optional `relayBest` field of the existing journal save; its current run still resets on exit. The Foundry stores local personal best score, fastest clear and number of completions per mode, difficulty and actual drones per wave in `meridian.foundry.v1`. Preset and matching custom counts share a category. Training requires one completed run, survival requires all three waves; defeat, abandonment and partial waves never update records. Records are separate from mission saves, do not award currency or unlock power, and remain local with memory fallback. Use the existing dark training panels and warm score accent; two concise lines in selection and results convey records without a new screen or artwork.

## Stage 12 — Original civic districts and interiors

Aster Court is an extension of the public streets beyond Meridian’s previous west boundary. The square and bank remain the city's main focal point; the court feels like a smaller civic place where time, craft and the city’s seasons are celebrated. The open terraced court leads through a broad east-facing entrance to the House of Hours, an original public exhibition hall. Dark teal enamel, warm textured stone, patinated brass, terracotta and clerestory daylight link the new district to the existing Art Deco vocabulary. The civic time dial is the focal exhibit; the exterior almanac is quieter, with four seasonal motifs. Retain a clear central walking aisle and sightline to the dial, localized physical boundaries, and consistent collision and camera clearance. Two distant west skyline towers move behind the extension to clear the new space; the original city’s seeded scene arrangement, bank, west print room, east tram shelter, mission placements and existing cast are otherwise preserved.

Optional E interactions describe the almanac and civic clock. They are public exploration-only lore, not a new field-note requirement, campaign, currency, checkpoint, or persistent progression. Existing journal routes, six-note count, Sunrise Study and both operations remain unchanged. Use the existing HUD for district names, prompts and contextual exploration goals. No external media, new audio, dependencies, new actors or lighting slots. The owner explicitly deferred hardware acceptance and authorized implementation/cloud tests on master; validate high-quality lighting, camera, full traversal from Meridian Square and performance on accelerated hardware later.

Dawnwater Walk is the contrasting east-side public garden. A narrower gate leads into an L-shaped path following a raised, decorative reflection basin around a bronze river bloom. Limestone paving, slate and blue-green enamel form a cooler palette than Aster Court; foliage and the curved ribs of the open Glassleaf Pavilion soften the silhouette. The pavilion offers a walk-through sculpture exhibit, with the river mosaic and glassleaf sculpture as optional observations. No swimming, simulated water, mechanical hazard, collectible or new persistent state. Two distant east skyline towers move behind the garden; keep the bank, tram shelter and all existing story geometry/controls intact. Ensure the basin and perimeter are solid, the path goes around rather than through the basin, and the glass pavilion has a clear central walkable route. Hardware validation remains deferred.

## Stage 11/13 — Reusable operations and Lantern Echo

The approved bounded campaign extension continues the sunrise story, not a new franchise or real-world heist scenario. The archive remembers the light but has forgotten the people who stayed awake to print the paper and run the trams. Vale links the two operations; the west print room, east tram shelter, atrium and gallery support a new route with a street Prism, untimed rings, an optional ticket/postcard and a recovered name plate. Reuse project-owned miniatures and the established red, brass and warm skyline palette. The existing briefing portraits, gallery reveal and skyline camera compositions are reused with new dialogue and captions; no generated audio or new assets. Two operations are now interconnected by a completion unlock, with no currency or power progression. Full new environment/campaign expansion is not claimed.

Keep the original Dawn runtime values, story and save namespace. The catalog selects the definition, per-operation record, staging, cinematic cues, menu, HUD, puzzles and encounter. Local selection is separate from the v1 checkpoint and best keys. Replay or cancel affects only that operation. The existing six presentation phases, actor roster and gallery are the current reusable scope; location-specific encounter/camera contracts can be expanded when a new environment is authorized.

## Stage 19 — Landscape input parity

Retain the existing landscape movement/action pad and touch look. Vale is available only during Crimson Dawn's authored escort objective; hiding it does not interrupt an existing movement contact. Operation combat offers the existing held Focus and Radio alongside Aim/Pulse/Load and equipment; Foundry controls stay unchanged. Multi-contact behavior is verified in Chromium emulation, not on target mobile hardware. No new mechanics, balance, save or audio changes.

## Approved story expansion direction (Stages 25–50)

The owner now wants a deeper original cinematic campaign with at least twelve substantial interconnected operations, preparation at the Lantern safehouse, playable crew perspectives and contextual switching, consequential text dialogue and outside radio coordination. Author fictional civilian encounters with de-escalation and safety outcomes, abstract tension, logic puzzles, alternative exploration routes, stylized drone combat, meaningful rewards and distinct endings. Preserve the existing sunrise narrative, characters, original assets, operations and saves; extend rather than clone or replace. New institutions, scenarios and dialogue must be fictional and original. Avoid realistic crime or coercion instruction. Voiceover is deferred by the owner; use readable text with speaker cues and accessibility controls, without changing existing audio. [CAMPAIGN_EXPANSION.md](CAMPAIGN_EXPANSION.md) is the approved development path; proposed mission concepts and mechanics remain unimplemented until their checkpoints.

## Stage 26.1 — Lantern playable crew handoff

Wren and Lumen can exchange playable control in free exploration at a close, unobstructed ground-level Lantern opportunity, using their actual original rigs and colors. Wren waits safely as an NPC while Lumen is controlled; the same player capsule, locomotion, stamina and camera apply. The original Wren story/Foundry equipment mount and default identity are restored before mission/training. No switch in combat, dialogue, relay or unsafe physical states; no persistent character save mutation or unique abilities yet. Stage 26.2 adds Vale, Rook and Sable via nearest contextual selection, with Wren as the only return target. Stage 26.3 adds read-only crew field insights and opt-in temporary noncombat mission scope; no shipped mission enables it. Alternate perspectives cannot progress or save a mission and restore Wren before continuing. Original operations remain unchanged.

## Remaining design / acceptance questions
- Confirm campaign pacing, audience rating and balance through playtesting; the twelve-operation target is approved.
- Which platform comes first: desktop browser, mobile browser, or specific game portal?
- Should the game have only permitted non-musical effects (halal audio policy)? Current Stage 4 contains synthesized music, so compliance must not be claimed unless addressed.
- Tune the approved expanded campaign rewards and unlocks after testing; preserve existing scores/checkpoints.

The expansion direction above is approved; individual mission concepts remain proposed until implemented and verified. Monetization, multiplayer, new audio, publisher SDKs and release are not authorized by this document.

## Stage 27 — Lantern safehouse

The existing Lantern is the original crew hub. Three reversible briefing focuses give distinct advice, with no score/difficulty/save changes; existing optional conversations and Prism remain accessible. Reuse the original field-book UI, gold accent and clear keyboard/touch controls. The operation board preserves unlocks and returns to the hub on cancel; return after a mission uses an existing safe reset and validated standing point. Later story choices and durable consequences belong to Stage 28. Rendered navigation remains unverified.

## Stage 28 — Crew stories

Vale asks whether the crew should focus on Meridian’s people or archive memories; the answer unlocks a distinct Rook or Sable conversation. The final promise appears in later briefings and the full choice history stays readable. Stable node/choice IDs are stored separately from v1 mission saves; no replay farming or changes to existing operations. The new ledger enables future authored consequences and avoids inventing numerical relationship rewards.

## Stage 29 — Civilian stories

Inez and Kit have optional original encounters about Meridian’s fictional archive lights and memories. The player can offer company, listen, respect space or offer trusted help; each path has a distinct narrative outcome. Qualitative emotional labels are story presentation, not a realistic manipulation system. No force, real-world tactics, physical escort, rewards or persistent save changes. The Lantern shows the most recent session outcomes. Existing NPC dialogues remain.

## Stage 30 — Outside coordinator

Neri, an original archive liaison, provides optional contextual text through T/Link during noncombat mission phases. The advice names the current story task and optional bonus without real-world tactical guidance. It is separate from H crew radio/escort and has no new cast actor, voiceover, audio or progression effects.

## Stage 31 — Echo trails

The public exhibits of Meridian host two optional fantastical resonance trails. Each names a different required path through existing art and a distinct optional clue. Out-of-order inspection briefly unsettles the magical light, then recovery happens automatically. No guards, real security evasion, score penalties or persistent rewards. Starting a field assignment or relay ends the trail, preserving original progression. This bounded field layer complements later authored fictional stealth scenes.

## Stage 32 — Archive seals and loadout preferences

One-time fictional seals are earned by distinct successful operations; valid prior bests recover the same entitlement. A separate versioned ledger derives the balance and prevents duplicate claims and spending. In the Lantern, the player may unlock Ripple or Eclipse as a starting-slot preference and select it explicitly. No real payments, extra equipment, changed damage or score; all original equipment stays usable and checkpoint restores retain recorded slots. Fresh-run selection defaults to Halo.

## Stage 33 — Archive lattice

An original fictional Art Deco-inspired constellation mosaic with two unique authored 3×3 clue sets. Each row and column contains Sun, Moon and Star once; fixed clues, optional Sable hints, explicit check and reset make it understandable and accessible by keyboard and touch. Play at the Lantern; future authored operations can opt into the reusable `lattice` challenge. No real-world lock, security procedure, points or new save fields. Existing Prism, rings and Sunrise Study are unchanged.

## Stage 34 — Echo remix

An optional original Foundry playlist varies three phase counts within the established simulation bounds and asks for distinct optional resonance events (existing color change, charge restore, both). Health/score/time carry as in survival. It has a separate session summary and never changes standard records, damage, targeting, enemy behavior, campaigns or reward ledger. Missed optional goals do not block success. Rendered balance and complete public gameplay remain open.

## Stage 35 — Silent Vault

The third original operation links the Lantern, public House of Hours in Aster Court, and Meridian’s fictional archive. A promise to preserve public art or personal remembrance selects a distinct optional clue and finale while keeping the required route finishable. The safe Lantern briefing allows temporary crew perspective; the lattice uses original fixed symbol clues. The final fictional echo encounter reuses the established simulation. This bounded vertical slice reuses current geometry/art and contains no real-world crime procedure. Continuous rendered acceptance and additional unique locations remain future work.
