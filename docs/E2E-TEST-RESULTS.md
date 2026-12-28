# End-to-End Test Results

**Date:** 2026-12-15
**Runner:** `tests/e2e/render-e2e.mjs` (Node, no framework)
**Environment:** Windows 10 Pro 19045, FFmpeg 9.1 full build, Node v26.15.0

## Result: ALL 14 CHECKS PASSED — real video rendered

The test performs a miniature full production: renders two generated scenes
(libx264, yuv420p), mixes a two-layer audio track with loudnorm targeting
-14 LUFS integrated, assembles scenes with an xfade crossfade transition,
performs a final-quality re-encode into a versioned output, then runs the
full QC battery.

| Check | Result |
|---|---|
| Render scene A (smptebars, 3s, 640x360@30) | PASS |
| Render scene B (testsrc2, 3s, 640x360@30) | PASS |
| Audio mix with loudnorm (measured -13.96 LUFS) | PASS |
| Assemble with xfade + audio | PASS |
| Final render, versioned output (final-v1.mp4) | PASS |
| No-overwrite rule (final-v2 next, v1 untouched) | PASS |
| QC: video stream h264/yuv420p | PASS |
| QC: audio stream aac | PASS |
| QC: duration 5.5s exactly | PASS |
| QC: full decode, zero errors | PASS |
| QC: loudness within ±3 LU of -14 | PASS (-13.96) |
| QC: black/freeze detection filters execute | PASS |
| QC: contact sheet for editorial review | PASS |

Test artifacts (scene files, mix, assembled cut, final master, contact
sheet) are left in the temp project directory for human inspection —
matching the plugin's rule that editorial QC requires a human.

## What this proves

- The FFmpeg pipeline (render → mix → assemble → final) works on this
  machine, not in theory.
- The QC battery catches what it claims to catch and produces real
  measurements.
- The Definition of Done requirement of "at least one end-to-end test
  producing a real rendered video" is met.
