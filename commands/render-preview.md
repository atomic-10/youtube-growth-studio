---
description: Render a low-resolution preview cut for review before any final render
argument-hint: <project folder>
---

# render-preview

Render a reviewable preview of the project at: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user for the project folder (or for the timeline file if they want a specific cut).

## Goal

Produce a fast, low-resolution preview that lets the creator judge the full video — pacing, audio sync, visuals, story flow — before any expensive final render. This is a mandatory gate on the path to `/render-final`.

## Steps

1. Confirm inputs: `edit/timeline.json` and `edit/assemble-commands.md` exist, scene assets are present (preview-quality acceptable), and the audio cue sheet is populated. Report anything missing.
2. Verify FFmpeg is installed and supports the filters the timeline needs. Do not proceed on assumed capability.
3. Delegate the render to the **video-editing-agent** with the timeline and these preview settings:
   - Resolution: 640×360 (or half-res of target), target fps preserved
   - Video codec: H.264, fast preset, CRF ~28
   - Audio: AAC, apply the mixdown/ducking from the cue sheet (preview must include real audio mix, not silence)
   - Burned-in scene ID + timecode overlay if available (via `drawtext`), so review notes can reference exact moments
4. Render to `renders/preview-<date>-v<N>.mp4` — versioned, never overwriting a previous preview.
5. Run a quick technical sanity check on the output: duration matches timeline, audio present and not clipped, file plays (verify via `ffprobe`).
6. Update `production-checklist.md`: preview rendered, path recorded, awaiting user review.

## Guardrails

- This is a preview — never render at final resolution/quality here, even if asked indirectly; route final-quality requests through the gated `/render-final`.
- Versioned filenames only; approved previews are never overwritten.

## Deliverable

`renders/preview-<date>-v<N>.mp4` verified with `ffprobe` (duration, streams, audio present), plus a short summary of duration, file size, and any assembly warnings. End by asking the user to review and stating that `/video-qc` and explicit approval are required before `/render-final`.
