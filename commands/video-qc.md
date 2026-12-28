---
description: Technical and editorial QC of a video — PASS/WARNING/FAIL report
argument-hint: <video file or project folder>
---

# video-qc

Run quality control on: **$ARGUMENTS** (a video file path, or a project folder whose latest render should be checked)

If `$ARGUMENTS` is empty, ask the user for the video file or project folder. If given a project folder, check the most recent preview/final render in `renders/`.

## Goal

A rigorous QC pass producing a PASS/WARNING/FAIL verdict per check. QC protects the creator from publishing something broken or embarrassing — err toward flagging.

## Technical checks

Run `ffprobe`/`ffmpeg` to verify and report:
- **Streams**: video + audio present, correct codecs, no corrupt/garbled stream
- **Duration**: matches timeline expectation (flag drift > 2s)
- **Resolution/fps**: matches the render spec (preview vs. final expectations differ — judge accordingly)
- **Audio levels**: loudness near target (≈ -14 LUFS for final), peak clipping, silence gaps > 3s, channel mapping
- **A/V sync**: spot-check sync at start, middle, end
- **File integrity**: moov atom/plays-from-start, no truncation (compare expected vs. actual duration/bitrate)
- **Black/frozen frames**: scan for long black segments or frozen frames (`blackdetect`, `freezedetect`)

## Editorial checks

Delegate a watch-through review to the **quality-rights-agent**:
- Does the cut follow the storyboard (scene order, presence)?
- On-screen text: spelling, timing, safe-area
- Claim tags from the script: any UNVERIFIED/DISPUTED claim shown as settled fact in VO or on-screen text?
- Audio: VO intelligibility, music not drowning VO, jarring level jumps
- Characters (if any): match approved design bibles — deviations listed per scene
- Rights visibility check: any watermark, logo, or asset visible on screen whose license is unresolved in the cue sheet?

## Report format

For each check: **PASS** / **WARNING** (with specifics) / **FAIL** (with specifics and how to fix). Save as `qc/qc-<date>-<file>.md` in the project folder.

## Guardrails

- A FAIL on any critical technical check (corrupt file, no audio, broken sync) must be stated up top, not buried.
- QC reports; it does not fix. Route fixes back to `/edit-video`, `/vfx`, or `/audio-design`.

## Deliverable

`qc/qc-<date>-<file>.md` — the full PASS/WARNING/FAIL report with an overall verdict line. End by stating whether the video is cleared to proceed (e.g., to `/render-final` or `/publish-check`) or which FAILs block it.
