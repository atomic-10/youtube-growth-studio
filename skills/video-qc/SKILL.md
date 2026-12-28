---
name: video-qc
description: Runs full quality control on a rendered video - technical stream checks, full decode test, loudness measurement, visual contact sheet, audio layer check, and editorial review - emitting PASS/WARNING/FAIL per item. Use before approving any render as final.
---

# Video QC

Run complete quality control on a rendered file and emit a structured
report (templates/final-qc-report.md) with PASS/WARNING/FAIL per item and
an overall verdict.

**Prime directive, stated to the creator every time: a render command
succeeding does NOT mean the video is production-ready.** QC exists
because errors hide inside successful renders.

## Step 0 — Detect capabilities

Verify `ffmpeg -version` and `ffprobe -version`. Missing tool → report and
stop that check category as UNVERIFIABLE (counts as WARNING, not PASS).

## Step 1 — Technical QC

- **Stream check**: `ffprobe -v error -show_streams -show_format <file>`.
  Confirm: video+audio streams present, expected resolution/fps/pixel
  format, duration matches the timeline (within tolerance ~0.5s), audio
  sample rate as planned.
- **Full decode test**: `ffmpeg -v error -i <file> -f null -` over the
  ENTIRE file. Any error line = FAIL (corrupt frames, decode errors).
- **Loudness**: `ffmpeg -i <file> -af loudnorm=print_format=summary -f null -`
  and compare measured integrated LUFS to -14 target (±1 LU acceptable →
  PASS; within ±2 → WARNING; beyond → FAIL) and true peak ≤ -1 dBTP.
- **Bitrate/size sanity**: file size plausible for duration and codec;
  absurd sizes flag a settings mistake.

## Step 2 — Visual QC (human inspection required)

- Generate a contact sheet:
  `ffmpeg -i <file> -vf "fps=1/10,scale=480:-1,tile=6x5" -frames:v 1 contact_sheet.jpg`
  (adjust fps interval to yield a manageable grid; for long videos make
  multiple sheets).
- Present the contact sheet path(s) for HUMAN review. The creator (or
  reviewer) checks: text legibility, aspect/distortion, black frames,
  stuck frames, color inconsistencies, subtitling/caption readability.
  Claude can flag obvious anomalies from the sheets but visual judgment
  is the human's — do not auto-PASS visuals.

## Step 3 — Audio QC

- Confirm audio stream exists for the full duration (no silent tail or
  truncated audio; compare audio stream duration vs video).
- Layer check against the cue sheet: music present where planned, no
  clipping (sample peak check), narration intelligible at low volume
  (creator spot-listen task), no dead-air stretches beyond intentional
  pauses.

## Step 4 — Editorial QC

- Duration matches the approved script/plan intent.
- Hook intact at the start (first seconds match the approved script's
  hook).
- No placeholder assets, watermarks, or test cards left in the master.
- End screens / outro present as planned.
- Every timeline event traceable to the storyboard (spot-check scenes
  against the storyboard JSON).

## Step 5 — Report (templates/final-qc-report.md)

Emit per item: check, method/command used, result, PASS/WARNING/FAIL.
Overall verdict rules:
- Any FAIL → overall FAIL (list remediation).
- Only WARNINGs → overall WARNING (creator must acknowledge each).
- All PASS → overall PASS.

Include the human-inspection checklist (contact sheets + spot-listen) as
explicitly pending-until-human-confirmed items.

Related: `/render-final`, `/publish-check`, `/edit-video`.
