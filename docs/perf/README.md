# H02 · Local performance traces

Add `?benchmark` to a local game URL. A smaller status display on short or narrow screens keeps the opening instructions visible. In the browser console inspect `document.querySelector('#performanceStats').snapshot()` or capture its JSON before leaving the page. This is a detached copy. Only the recorder's measurements are included. No game inputs, save contents or telemetry are written or transmitted by the recorder. Reload without the query to turn it off.

## Capture and compare

1. Build with `npm run build`. Run `PERF_OUT=route.json node tests/browser-performance.js route` with Chrome installed. Set CHROME_PATH for another Chromium executable. Use SOFTWARE_GL=1 only for an explicitly labeled software baseline with CHROME_PATH. Optionally set PERF_SCREEN to a local PNG path.
2. The test uses a fresh browser context, nested production build, 680×410 viewport and Low settings. It opens Play story, looks, pauses, skips the remaining tutorial and opening films, moves in Crimson Dawn for at least 600 seconds and returns to Home through Pause. PERF_SECONDS changes the movement interval for shorter checks. Rendering remains enabled. The two snapshots preserve startup and the tail of the run. They overlap on short runs. Avoid summing their totals.
3. For device work use the [hardware log](HARDWARE_LOG.md) and record a matching diagnostics-off run. Walk an ordinary route including conversations, opening doors, combat, checkpoint retry and return. Capture real platform traces where possible, especially on the reported RTX 4050. Keep mobile emulation separate from physical devices.

## Reading the trace

- Times use milliseconds relative to the page's performance time origin. The first boot mark follows module loading. Wall time starts at recorder construction. Active time sums observed playable phase spans, excluding menus, paused, hidden, portrait and modal presentation spans. Transitions are sampled on frames except visibility events. Under heavy stalls a transition can be detected late.
- Events retain 128 phase changes and input milestones combined. Frames retain the most recent 600 samples across all scenes, including menus. Long tasks retain the latest 128 observed [start, duration] pairs when supported. Each total counts all rows since startup. Earlier rows roll off independently. Buffered long tasks may precede boot.
- For a frame, at is callback entry. gapMs uses successive animation timestamps. mainMs ends after the render call, simulationMs covers the fixed-step loop including controller and combat, renderMs covers the synchronous render call including any driver wait. These measurements do not isolate GPU execution or Rapier cost. steps counts 90 Hz game ticks, debtMs is residual accumulator time and clippedMs is active gap above the existing 100 ms delta cap. A boundary frame may include a gap from the prior scene.
- dispatchMs measures event timestamp to listener. toFrameMs measures the earliest pending trusted input timestamp to the next recorded frame start. Neither measures pixel presentation. Heap bytes are approximate when available. Texture and geometry values count renderer objects. Summary FPS and p95 use the latest 120 sampled play intervals. Worst and stalls span the play samples. A long task near a stall is a lead for investigation, not a diagnosis.

Run `node docs/perf/summarize.mjs route.json` for chronological milestones and nearest-rank median, p95 and maximum by metric. The table uses Crimson Dawn frames in the final buffer only. If more than 600 total frames were recorded this table may exclude earlier mission frames. Browser memory and long tasks can be unavailable. Input percentiles use only frames containing pending input.

## Outstanding device runs

| Environment | Status |
| --- | --- |
| Reported RTX 4050 laptop | Missing. Confirm active GPU, driver, OS, power mode, refresh and time between freezes. |
| Physical Android Chrome | Missing. Record thermals, touch latency, memory pressure and sustained pacing. |
| Physical iPhone Safari | Missing. Check visual viewport and alternate memory tools if heap/long tasks unavailable. |
| Independent human playthrough | Pending. Browser automation moves the character through public controls in the opening scene. It does not play a full mission. |

## H02 baseline · 25 December 2026

[Raw snapshots](h02-swiftshader.json) from the H02 production build, Chromium 156.0.8078.79, Linux SwiftShader software rendering, Low shadows off, light crowd, reduced motion. Shared Cloud CPU with concurrent regression and browser checks during the early part. No renderer suppression. One automated run, no hardware inference. Use `node docs/perf/summarize.mjs docs/perf/h02-swiftshader.json` to reproduce the table.

The first Home frame started 3.10 s after navigation. Tutorial began at 14.07 s and first recorded playable input arrived at 18.48 s. After tutorial pause and film skips, Crimson Dawn ran for 600.65 s across 136 movement inputs, then paused and returned to Home. The recorder measured 644.88 s wall and 612.58 s active time including tutorial. It captured 493 frames and 59 browser long tasks overall. The small display cleared the tutorial at 680×410.

| Crimson Dawn only, 472 frames | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: |
| Frame interval | 1183.2 | 2166.5 | 5949.7 |
| Main callback through render | 12.8 | 47.3 | 4465.4 |
| Fixed-step loop | 4.6 | 11 | 49.6 |
| Render submission | 6.9 | 39 | 57.9 |
| Input timestamp to next callback, 136 samples | 592.3 | 1741.4 | 4417.5 |

459 mission intervals reached one second. The HUD summary counts 464 including tutorial, with p95 based only on the rolling window. 467 of 472 mission frames executed nine steps. The rest executed one or two. Peak reported heap was 61,532,096 bytes, with 101 textures and 81 geometries at peak. These counters do not establish absence of a leak.

Two investigations remain distinct. Most gaps substantially exceed callback costs. Compare software scheduling and presentation against an identical hardware trace. The outlier callback at 62.896 s lasted 4,465.4 ms with 3.9 ms in simulation and 5.6 ms in the final render call. Capture a CPU profile around the first minute, separating mission HUD/portrait work, cast, audio, other rendering and garbage collection. These measurements do not establish a cause or periodicity. Repeat without diagnostics to quantify overhead on the target device.
