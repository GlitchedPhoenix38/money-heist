# Hardware run record

Copy for each device and run. Omit account names, personal paths and storage contents. Leave unavailable counters marked unavailable.

| Field | Observed value |
| --- | --- |
| Build SHA, OS and browser versions | |
| Device, CPU, physical GPU selected and driver | |
| Power source, thermal state, other load | |
| Browser, top-level or embed, allowed fullscreen | |
| Display refresh, viewport, DPR, input and orientation | |
| Quality, scale range, shadow, crowd, adaptive setting | |
| Cold or warm, initial story beat, route and controls | |
| Diagnostics off comparison / enabled overhead | |
| Navigation → Home / first control / mission time | |
| Wall time / active play / simulation ticks | |
| Sample count, median, p95, p99 and worst interval | |
| Gaps ≥1 second, timestamps and spacing | |
| Dispatch, input to frame start, long tasks | |
| Simulation and render call times, clipped time and remaining debt | |
| Draws, triangles, textures, geometries and heap range | |
| Context loss, memory pressure or thermal warnings | |
| Trace path, reproduction rate, confounders and next test | |

Use three comparable ten-minute runs after warm-up for hardware acceptance. For any gap over 100 ms capture a trace covering five seconds on each side if supported. Compare against the [QA budgets](../../HEIST_QA_MATRIX.md). Redact sensitive browser traces before sharing anything.
