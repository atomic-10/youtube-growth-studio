---
name: render-preview
description: Renders a fast low-resolution preview (e.g. 480p, high CRF) of the assembled edit for creator review, and reports the output path and how to review it. Use before any final render.
---

# Render Preview

Produce a fast, low-resolution preview of the current timeline for creator
review. A preview is for judging content, pacing, audio, and story — not
for judging final image quality.

## Step 0 — Detect capabilities

Verify `ffmpeg -version`. If missing, stop and report.

## Step 1 — Input

- The current timeline JSON and its manifest from `/edit-video` (or
  checkpoint). Confirm which timeline version to render; if multiple
  exist, ask.

## Step 2 — Preview render settings

Optimize for speed and small size, keeping audio quality intact (audio
judgments happen on the preview):

- Resolution: 480p (854x480) or match aspect if vertical (480x854).
- Video: libx264, high CRF (e.g. 28–32), preset veryfast/ultrafast.
- Audio: keep AAC 192k — never degrade audio in a preview.
- fps: keep source fps (audio sync must be judgeable).

Example:
`ffmpeg -i edit_v1.mp4 -vf "scale=-2:480" -c:v libx264 -crf 30 -preset veryfast -c:a aac -b:a 192k preview_v1.mp4`

## Step 3 — Render and verify

- Render to `previews/preview_<timeline-version>.mp4`.
- Probe the output with ffprobe: confirm duration matches the timeline
  and audio stream is present. A duration mismatch means the assembly has
  a problem — report it rather than hand over a broken preview.

## Step 4 — Report to creator

Tell the creator:

1. The output path (absolute).
2. How to review: watch the whole thing once without stopping; note
   timestamps where attention dips; listen on normal speakers AND
   headphones; judge pacing and audio, not final sharpness.
3. What this preview can't show: final image quality, fine text
   legibility, color grading subtleties — those are judged on the
   full-quality render after approval.
4. The timeline version and input manifest it was built from.

## Step 5 — Next step

Explicitly state: this is a preview — the FULL-QUALITY render is gated
(``/render-final``) and requires the creator's preview approval, a passing
QC, and explicit approval in the conversation. Do not start `/render-final`
from here without those conditions.

Related: `/edit-video`, `/video-qc`, `/render-final`.
