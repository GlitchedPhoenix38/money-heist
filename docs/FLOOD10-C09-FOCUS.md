# FLOOD10 C09 recap focus containment — checkpoint evidence

- Verified implementation: [`2056c63bfae400cbc882c6044a876ea16ef6dd24`](https://github.com/GlitchedPhoenix38/money-heist/commit/2056c63bfae400cbc882c6044a876ea16ef6dd24).
- Exact implementation tree: `02f262bc519c04d114a1c877160c1654cb3209fd` (independently tested local implementation `2a818a2b9f69d09ee330c40cc6829f68e664a3c2`).
- Recovery before this fix: `ed05b5b0025051febbd62a1242180541e679e3ab` — complete FLOOD10 bounded C09 remains intact.
- Scope: Nova's two-file focus containment repair and focused browser regression. The shared modal Tab handler now sends forward/reverse Tab to the first/last eligible control when the active element is outside the eligible list (including after clicking a non-focusable recap header or padding). Native interior navigation, disabled-control exclusion, scrollable region, boundary wrap, Escape and Return behavior are otherwise unchanged. No story graph, save schema, gameplay, guide behavior, CSS, roster or release changes.

## Exact candidate verification

Nova's independently supplied exact patch passed 12/12 mixed keyboard/mouse focus cases across ramp, lift and deferred routes; C07 both groups × 540/600 desktop height × 100/200% text scale 8/8 (632 pre-confirm saved-slot/quarantine comparisons). Nova also reported the complete 88-command regression suite and production build passing.

Cipher independently downloaded the pinned Nova patch, verified its SHA-256 `bc975f597b056c24fb8b15caa769b42a8a640bb417415d83f63dc23cf1cfbfda`, checked clean application to the rollback base, and compared the index tree and both exact blob IDs. Fresh isolated Linux checkout with actual Chromium 158, Playwright, real Rapier/IndexedDB and public Vite menu; renderer-only render/renderStory suppression, not native GPU or complete visual acceptance.

- C09 authentic v9 deferred lift -> ramp/Ivo route, 960×540 and 200%: **4/4** mixed pointer/Tab cases independent of Nova. Heading and padding clicks sent activeElement to BODY; forward Tab correctly entered the recap scroll region and reverse Tab reached Return. Keyboard-only wrap, End/Home scroll, visible focus, pinned title/Return, Escape containment and Enter return to public legacy menu all passed. Real keyboard guide Start, Space brake, Pause/Resume, inspection, confirmation and completed-route reload passed, with earlier exact v8/v9 raw slots/quarantine unchanged and 18 original identities, 11 received/7 sheltered. No page or console errors.
- C07 Sena only: **4/4** independent actual browser cases, 960×540/600 and 100/200%; 316 exact pre-confirm slot/quarantine samples. Wrong-emblem feedback and correct focus visible, disabled Confirm excluded from Tab, Escape/retry and actual route through receipt confirmation to water-call passed. v7 slot unchanged, 18 IDs and 11/7. No page or console errors. Nova's exact both-group matrix is above.
- Full existing `npm run test:regression`: **88/88**, exit 0 on frozen exact implementation (includes 1,664 v9 endings, 1,832 prior playing/result checkpoints, 104 readiness paths, 208 forged rejects and both physical C09 routes).
- `npm run package:steam`: exact Vite production build passed, 230 modules; Flood lazy JS 202.84 kB, associated CSS 7.57 kB. `node tests/steam-package.mjs`: **73-file Windows x64 cross-package** pass, including PE x64, runtime, ASAR, entrypoints and production/desktop byte identity; test file not shipped.
  - ASAR SHA-256: `2b7a409c4ebbc9f125d6273a6046d5d282df65b47c3be68ebc0e6b1f9f4ca3a9`.
  - EXE SHA-256: `018729f8ba773633917490d9b5d02735b696e3cd175b29bd68a64dec225c36a6`.

## Limitations and resume

Native Windows launch, RTX/full rendered, physical hardware, human playthrough and screen-reader acceptance **not tested** for this implementation. The earlier FLOOD10 actual low software render timed out at Continue; this checkpoint does not resolve that limit. The prior owner/Atlas hardware package remains untouched. Nova's separate low-priority repeated guide disabled/label mutation (20 writes each over ten sampled frames in Cipher's deferred test) remains unchanged and outside the focus repair. Do not infer screen-reader usability from keyboard tests. Startup optimization is not integrated. C09 remains **pre-crossing readiness only**: no final crossing, no new receipt/disposition, no skiff or epilogue. Preserve v1–v10 history, 18 identities, exact 11 received/7 sheltered and original route/support/privacy conditions; wait for separate explicit owner/lead assignment before any next stage.
