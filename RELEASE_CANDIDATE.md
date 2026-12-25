# The Grand Heist — Stage 50 development candidate (historical)

**Superseded for new development testing by Stage 51.** See [Stage 51 visual upgrade and candidate](docs/stage51/README.md). The Stage 50 archive and rollback commit remain valid historical checkpoints.
**Date:** 2026-12-25. **Status: implementation consolidated; release approval and real-device acceptance pending.** This is an SDK-free non-commercial development build, not an approved public release.

## Verified candidate
- Production source/dependency base: master `22a5d697c184bb468efa64977b154417990fd8bd` (Stage 49 recovery index); Stage 50 changes only the packer and documentation, not game runtime.
- Clean pinned install with `npm ci`; Vite 6.4.6 production build. All 48 regression suites passed. Fresh full `npm audit` reported zero known vulnerabilities.
- All 12 bounded story operations authored. Fresh integration fixture ran three complete campaign difficulty graphs with 372 checkpoint reloads, original choices, timed/missed bonus paths, rewards and epilogues. The actual director fixture covered 130 natural and 260 skip sequences. Real Rapier movement, camera clearance and original crew handoff fixtures cover authored venues.
- Normalized ZIP timestamps and metadata. Two consecutive packages of the identical production tree had the same SHA-256; all 12 package regression cases passed again.
- **Archive:** 2,749,271 bytes, 12 files, 9,999,917 extracted bytes, largest file 2,163,088 bytes, longest path 25 characters. SHA-256: `b9f57f2649942042d0d218195917f066831a5bbd2bc41f954a61e15af736a12d`.
- Numeric publisher preflight passes itch.io HTML5 and CrazyGames Basic/mobile-size thresholds. These checks are not publisher approval. Sources and open requirements are in [PUBLISHING_READINESS.md](PUBLISHING_READINESS.md).
- Original source assets and distributed notices: [ASSET_LICENSES.md](ASSET_LICENSES.md). No new voiceover, soundtrack, SDK, advertising or release integration. Existing audio policy approval remains open.

## How to test
For the source repository, verify master and run `npm ci` followed by `npm run dev` (loopback server). For the ZIP, extract it and serve the folder using a local static HTTP server; do not open index.html via file://, as browser module/asset restrictions may prevent loading. The browser must support WebGL 2. On Windows, from the extracted directory with Python installed, run `python -m http.server 8000 --bind 127.0.0.1` then open `http://127.0.0.1:8000/`.

The existing Vercel playtest is https://money-heist-nu.vercel.app/. A cloud-browser attempt returned HTTP 200 but failed to create a WebGL context twice. Its rendered version was not established; no manual deployment has been made.

## Acceptance gate — not yet passed
- Run a real fresh full campaign using ordinary public controls on a WebGL-capable PC (Chrome/Edge), including cinematic skip/reduced motion, new venues, failure/retry, endgame and archive. Deterministic fixtures are not rendered gameplay.
- Repeat on real Android/iPhone landscape, verify touch controls, layout, rotation, audio interruption/pause recovery, local saves, reload and replay. Check Chromebook-class startup, sustained performance and memory.
- Test a nested hosted iframe and actual pointer-lock/fullscreen/audio/storage behavior. Use private portal preview only after the owner selects a portal and grants the applicable integration/upload authorization.
- Human difficulty/balance, visual and accessibility acceptance, audio-policy listening, title/distribution rights, content rating and beta feedback remain open. No publisher rating, approval or commercial release claimed.

## Recovery
Every verified numbered milestone is indexed by exact GitHub commit in [VERSION_HISTORY.md](VERSION_HISTORY.md), with no force-push or branch proliferation. Restore an earlier version only at the owner's explicit direction, as a new forward rollback commit; preserve history and local saves, check compatibility and rerun tests. This development candidate is stored privately, not published.

## Next action
The planned Stages 25–50 have bounded implementation/checkpoint evidence. Further release work is blocked on actual rendered/device acceptance and explicit portal/rights/audio decisions. Begin with one fresh PC playthrough and targeted physical-device checks; fix any concrete issue before release approval. Model recommendation: GPT-6.2 Medium for routine verification and High for complex graphics or lifecycle bugs. Recommendations are informational; actual Dot model selection is not controlled from this development session.
