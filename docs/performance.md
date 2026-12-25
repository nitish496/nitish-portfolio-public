# Performance

Measured on 23 December 2026 in headless Chromium at 1440x900, in a cloud container with **no GPU** (software rendering).
Frame rate is not reported because a software renderer says nothing about a real graphics chip.

| What | Measured |
|---|---|
| First load, uncompressed | about 1 MB, of which three.js is 580 KB (150 KB gzipped) and fonts 82 KB. Certificate pictures (330 KB) load only near their section |
| Draw calls per frame, shadows included | 88 to 477 |
| Triangles per frame, shadows included | 46,000 to 444,000 |
| Draw calls once everything has settled | 0 (4 to 5 seconds after a scroll, about 16 seconds after the opening) |

If frames stay slow the page lowers its own drawing resolution in steps, to 0.75. Smoothness on a real phone or laptop has not been measured.

`tools/perf-trace.js` traces main-thread work over a whole-page scroll.
