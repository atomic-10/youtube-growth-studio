---
description: Design the full 6-layer audio plan and cue sheet for a script or storyboard
argument-hint: <script or storyboard path>
---

# audio-design

Design the complete audio plan for: **$ARGUMENTS** (a script path or `storyboard/storyboard.json`)

If `$ARGUMENTS` is empty, ask the user for the script or storyboard path (and project folder) before proceeding.

## Goal

Produce a complete audio design across six layers, mapped to the storyboard scene-by-scene, plus a cue sheet precise enough for `/edit-video` to assemble audio without guesswork.

## The 6 layers

1. **Voiceover** — delivery notes per section (pace, energy, emphasis), VO script timing estimates, recording or TTS spec (only tools actually installed — verify before promising TTS output).
2. **Music** — mood arc per section (e.g., tension → reveal → payoff), entry/exit points, and **licensing status**: only sources verified as licensed/royalty-free; mark anything unresolved as a blocker. Never claim a track is cleared when its status is unknown.
3. **Sound effects (SFX)** — spot effects keyed to storyboard moments, with source and license status.
4. **Ambience / room tone** — background beds per scene setting, level guidance relative to VO.
5. **Transitional audio** — whooshes, risers, stingers at section boundaries; where silence is deliberate.
6. **Mix** — target loudness (e.g., YouTube-normalized around -14 LUFS), ducking rules (music/SFX under VO), per-layer level targets, bus layout for the FFmpeg mixdown.

## Steps

1. Read the script/storyboard and build the plan per layer, scene by scene.
2. Delegate specialist review to the **audio-agent**: delivery notes, music arc, SFX spot list, and mix targets. 
3. Produce the cue sheet using `templates/audio-cue-sheet.md`: one row per cue — `scene_id`, `layer`, `asset/source`, `start/end`, `level`, `license status`.
4. Check tool availability for any planned audio processing (`ffmpeg -version`; TTS tools only if actually installed). Mark unavailable capabilities honestly.
5. Save the plan and cue sheet, update `production-checklist.md` audio phase.

## Guardrails

- Every audio asset must carry a real license status: `cleared (source)`, `unresolved`, or `n/a (original)`. Unresolved music/SFX blocks final render.
- No fabricated TTS/recording capabilities — verify tools first.

## Deliverable

`audio/audio-plan.md` (6 layers, scene-mapped) and `audio/cue-sheet.md` (complete cue rows with license status), checklist updated. End by listing any unresolved licensing blockers and recommending `/edit-video` or VO recording next.
