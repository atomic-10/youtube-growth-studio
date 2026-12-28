---
name: render-final
description: Runs the FULL-QUALITY render, gated behind preview approval, passing QC, and explicit creator approval in the conversation. Renders to a new versioned file and never overwrites approved work. Use only when the creator has approved the preview.
---

# Render Final

Execute the full-quality master render. This skill is GATED. The gate is
not a formality — an expensive render of an unapproved cut wastes hours
and disk.

## The gate — all three must hold before rendering

1. **Preview approved by the creator.** The creator has watched the
   preview from `/render-preview` and explicitly approved it in this
   conversation ("looks good", "approved"). Silence or moving on is NOT
   approval.
2. **QC is not failing.** `/video-qc` has been run on the current
   assembly (or at minimum the preview) with no FAIL items outstanding.
   WARNINGs must be acknowledged by the creator. If QC hasn't run, offer
   it first.
3. **Explicit user approval in the conversation to START the final
   render.** Ask directly: "The final render will take approximately X
   and Y GB. Do you approve starting the full-quality render now?" and
   wait for a yes.

If any gate fails: stop, state which gate failed, and what's needed.

## Step 0 — Detect capabilities

Verify `ffmpeg -version`. Confirm disk space on the output volume
(`Get-PSDrive` or equivalent) exceeds the estimate from the production
plan. Confirm the timeline version to render.

## Step 1 — Render settings

From the production plan (or YouTube-appropriate defaults if unspecified):

- Resolution/fps per plan (e.g. 1080p or 4K at source fps).
- libx264 (or libx265 if plan says so), CRF 16–18 (visually lossless-ish
  master) or plan-specified bitrate, preset slow/medium.
- Audio: AAC 256k+ or WAV master per plan; -14 LUFS mix confirmed from
  `/audio-design` measurement.
- Pixel format yuv420p for compatibility; faststart flag for streaming.

Example:
`ffmpeg -i edit_v2.mp4 -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart renders/final_v1.mp4`

## Step 2 — Render to a NEW versioned file

Output to `renders/final_v<N>.mp4` with the next unused version number.
NEVER overwrite an existing approved render — if the same timeline is
re-rendered, bump the version. Record in the checkpoint: timeline version,
settings, output path, duration, file size, hash, start/end time.

## Step 3 — Verify the render

- ffprobe the output: streams present, duration matches timeline, expected
  resolution/fps.
- Spot-decode check: `ffmpeg -v error -i renders/final_v1.mp4 -f null -`
  (full file; errors here mean a corrupt render).
- Report exact loudness measurement of the final file.

A command succeeding is NOT proof of quality — the verification above is
mandatory, and full QC (`/video-qc`) should still be run on the final
file.

## Step 4 — Report

Report: output path, duration, size, resolution/fps, loudness, hash, and
the gate state that authorized it. Offer `/video-qc` on the final file,
then `/thumbnail-package` when QC passes.

Related: `/render-preview`, `/video-qc`, `/edit-video`.
