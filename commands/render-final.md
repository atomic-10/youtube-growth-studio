---
description: GATED final render — requires preview approval, QC pass, and explicit user confirmation
argument-hint: <project folder>
---

# render-final

Perform the final render for the project at: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user for the project folder before anything else.

## Goal

Produce the final production-quality video — but only after every gate is verifiably cleared. This command is the most expensive step in the pipeline and is hard-gated. **When in doubt, stop and ask.**

## Mandatory gates — verify all before rendering

1. **Preview approval**: A preview render exists (`renders/preview-*.mp4`) and the user has explicitly approved it. Look for the recorded approval in `production-checklist.md`. If there is no preview, or no recorded approval, stop and direct the user through `/render-preview` and review first.
2. **QC pass**: `/video-qc` has been run on the preview (or latest cut) with no FAIL items open. Read the QC report; any open FAIL or unresolved WARNING blocks the render.
3. **Character consistency**: if the video features characters, verify approved design bibles exist in `characters/` and `/character-consistency-check` has passed on the current storyboard/assets. Missing approved references block final production.
4. **Licensing**: check `audio/cue-sheet.md` — every music/SFX cue must show `cleared` or `n/a (original)`. Any `unresolved` entry blocks the render.
5. **Explicit user approval**: After confirming gates 1–4, ask the user directly: *"All gates passed. Approve the final render of <project>?"* Do not render on implied consent, and do not proceed if the user's answer is anything other than a clear yes. Record the approval (date + user confirmation) in `production-checklist.md`.

## Render steps

1. Verify FFmpeg/tooling capability for final settings. Use the production spec from `edit/timeline.json` (full resolution, H.264 high quality, `-14 LUFS` audio).
2. Delegate the render to the **video-editing-agent**. Output to `renders/final-<date>-v<N>.mp4` — **versioned; never overwrite any previously approved final render**.
3. Verify the output with `ffprobe`: duration, resolution, fps, audio streams, loudness.
4. Update `production-checklist.md`: final render complete, path, verification results.

## Guardrails

- A missing or ambiguous approval is a stop, not a judgment call.
- Never overwrite approved work; always new version.
- If any gate cannot be verified, report exactly which gate failed and what's needed to clear it.

## Deliverable

`renders/final-<date>-v<N>.mp4`, ffprobe-verified, with the gated approval trail recorded in `production-checklist.md`. End by recommending `/publish-check` (noting the plugin never uploads — publishing is manual).
