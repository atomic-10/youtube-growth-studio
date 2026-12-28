---
description: Build a scene-by-scene storyboard JSON from a script, with per-scene justification
argument-hint: <script path>
---

# storyboard

Create a storyboard for the script at: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user for the script path (typically `script/script-v1.md` or its post-audit revision), or offer to find the latest script in a project folder they name.

## Goal

Translate the script into a machine-readable, scene-by-scene storyboard that downstream commands (`/animate`, `/vfx`, `/audio-design`, `/edit-video`) can consume directly. Every scene must be justified — a storyboard beat with no reason to exist is a retention leak.

## Steps

1. Confirm the script has passed `/script-audit` (or the user explicitly accepts proceeding with unresolved CRITICAL findings — if any exist, refuse to proceed until revised).
2. Check `characters/` for approved character design bibles. Any character appearing in the storyboard must reference its locked bible path; if a character has no approved bible, note it as a blocker for final production (see `/character-consistency-check`).
3. Delegate storyboarding to the **storyboard-agent** to break the script into scenes and produce storyboard JSON following `templates/storyboard-schema.md`. Each scene object must include:
   - `scene_id`, `script_section`, `start/end timing estimate`
   - `visual_description` — what is on screen, concretely
   - `method` — the simplest capable production method: `static-image`, `animated-2d`, `motion-graphics`, `stock/b-roll`, `screen-recording`, `vfx`
   - `audio_notes` — VO line reference, SFX, music mood
   - `characters` — references to approved design bible paths (if any)
   - `justification` — one or two sentences on why this scene earns its runtime (hook, payoff, clarity, emotional beat, pacing relief)
4. Review the agent's output: challenge any scene whose justification is weak or whose `method` is more expensive than needed. Downgrade over-specified scenes to the simplest working method.
5. Validate the JSON parses and that scene IDs are contiguous and referenced correctly by audio notes.

## Guardrails

- Character designs referenced in the storyboard must point to locked/approved bibles — never invent or improvise a character look at storyboard stage.
- Simplest-capable-method rule: static image beats animation unless the scene genuinely needs motion.

## Deliverable

`storyboard/storyboard.json` (validated, schema-conforming) plus `storyboard/storyboard-summary.md` — a human-readable scene list with justifications, method per scene, and any character-bible blockers flagged. End by recommending `/production-plan` next.
