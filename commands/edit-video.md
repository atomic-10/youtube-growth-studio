---
description: Build the edit timeline and assemble the video with FFmpeg from project assets
argument-hint: <project folder>
---

# edit-video

Assemble the video for the project at: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user for the project folder. If it contains no storyboard or scene assets, report what's missing and stop.

## Goal

Build a deterministic edit timeline from the storyboard and scene assets, then assemble it with FFmpeg into a preview-ready cut. The edit must be re-runnable from the documented commands.

## Steps

1. Verify inputs exist and are in order: `storyboard/storyboard.json`, scene assets in `assets/scenes/`, audio per `audio/cue-sheet.md`. List any scene whose asset is missing or still in preview quality — those become `blocked` placeholders in the timeline, not silently skipped.
2. Character gate: if the video features characters, check their approved bibles exist in `characters/` and that referenced designs match. If approved references are missing, warn that final production is blocked (per `/character-consistency-check`) and continue only to preview stage.
3. Delegate timeline construction to the **video-editing-agent**: per `templates/edit-timeline.md`, produce `edit/timeline.json` mapping scene IDs → asset files → in/out points → transitions (`xfade` types/durations) → audio layer placement from the cue sheet (VO, music with ducking, SFX, ambience), with target output spec (resolution, fps, `-14 LUFS` audio normalize).
4. Translate the timeline into an FFmpeg assembly: filter_complex graph documented in `edit/assemble-commands.md` with the exact commands. Prefer explicit, readable chains over one mega-command where practical.
5. Assemble a **preview cut** (low/medium resolution) first. Never jump to production resolution — the preview is what the user reviews before `/render-preview`→`/render-final` gating.
6. Check the cut against the script's runtime estimate and flag significant drift. Update `production-checklist.md`.

## Guardrails

- Never overwrite an existing cut — version outputs (`cut-v1.mp4`, `cut-v2.mp4`).
- Missing assets are reported as blockers, never papered over with silent gaps or substitute footage.
- Verify FFmpeg availability and filter support (e.g., `xfade`) before promising the assembly.

## Deliverable

`edit/timeline.json`, `edit/assemble-commands.md` (reproducible commands), and the preview cut video with a drift report vs. target runtime. End by recommending `/render-preview` or listing missing assets to resolve first.
