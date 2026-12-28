---
name: edit-video
description: Builds the timeline JSON (templates/timeline-template.json) and assembles the full video via FFmpeg - non-destructive and checkpointed. Use when scene files, audio, and VFX are ready to be assembled into the master timeline.
---

# Edit Video

Assemble the final timeline from scene files, audio, and graphics. The
edit is non-destructive: source files are never modified, every assembly
is driven by a timeline JSON that can be rebuilt from scratch.

## Step 0 — Detect capabilities

Verify `ffmpeg -version` and `ffprobe -version`. FFmpeg is the assembly
engine. If FFmpeg is missing, stop and tell the creator — do not
approximate an edit with any other tool.

## Step 1 — Inventory inputs

- Scene files from `/animate` and `/vfx` (check the checkpoint file for
  what's approved and final).
- Audio: narration/dialogue stems and the mix from `/audio-design` (or
  assemble stems into the mix here if not done).
- Graphics: intro/outro cards, lower thirds, end-screen placeholders.
- Verify every input exists and probe it (resolution, fps, duration,
  audio presence) with ffprobe. Mismatches (fps, resolution, sample rate)
  get normalized in the timeline, not by editing source files.

## Step 2 — Build the timeline JSON

Populate templates/timeline-template.json as the project's timeline. For
each event record: start/end (seconds), source file, in/out points, any
filters (transitions, overlays, text), audio layer mapping, and the
purpose tag carried over from the storyboard. The timeline is the single
source of truth — every render reads from it.

Rules:
- Order follows the storyboard's scene sequence and script pacing.
- Transitions only where the storyboard calls for them; hard cuts are the
  default (they read faster and never look cheap).
- Every timeline event keeps its storyboard purpose tag — purposeless
  additions don't get added here either.

## Step 3 — Assemble via FFmpeg

- Build the video track: concat filter for back-to-back scenes, or
  xfade where transitions are specified, with explicit fps/scale
  normalization per the plan.
- Lay audio per the mix plan; if the mix is already done, mux it.
- Use filter_complex scripts saved to disk (edit/timeline-assembly.txt)
  so the exact command is reproducible and reviewable.
- Test assemble a short span first (first 30 seconds) before the full
  timeline; fix sync/level issues there.

## Step 4 — Checkpoints and non-destructive rules

- After a successful assembly pass, write a checkpoint: timeline version,
  input manifest with hashes, output path, ffmpeg command used.
- Never overwrite an approved assembly — new timeline version → new
  output file (edit_v1.mp4, edit_v2.mp4 ...).
- Rebuilding the timeline from sources must always be possible; nothing
  depends on a mutated source file.

## Step 5 — Output

Report: timeline path and version, output file, duration, ffmpeg command
used, any normalization applied, and known issues (sync drift, missing
scene, placeholder graphics). Offer `/render-preview` for a fast preview
render for creator review.

Related: `/audio-design`, `/animate`, `/vfx`, `/render-preview`.
