---
name: storyboard
description: Converts an approved script into a storyboard JSON with a purpose tag for every scene, cutting purposeless scenes, and mapping character scenes to approved character references. Use after a script is ready for production.
---

# Storyboard

Translate the script into a scene-by-scene storyboard at
templates/storyboard-template.json. The storyboard is the contract between
script and production: every downstream skill (production plan, animate,
VFX, edit) reads it.

## Input

- Approved script (from `/script` Pass 5 or a script that passed
  `/script-audit` with READY). If the script is unapproved, confirm with
  the creator before storyboarding.
- Approved character references, if the video includes recurring
  characters/styles (ask the creator which references are approved; never
  assume).

## Step 1 — Break the script into scenes

Each scene = one continuous visual unit. For each scene record:

- `id` — stable scene identifier (S01, S02, ...).
- `script_ref` — the timestamp/section it covers.
- `purpose` — exactly one of: `setup`, `payoff`, `evidence`, `emotion`,
  `transition`, `retention`. This tag is mandatory.
- `description` — what is on screen.
- `visual_method` — current best-guess method (motion graphics, screen
  recording, stock/archival, animated character, live-action placeholder,
  diagram, title card). Final method is chosen in `/production-plan`.
- `duration_sec` — estimated, from the script's pacing.
- `narration_ref` — the narration/dialogue lines it supports.
- `characters` — if any character appears: which approved character
  reference(s) this scene requires (by reference ID from the creator's
  approved set). A scene requiring an unapproved character is flagged.
- `assets_needed` — imagery, footage, or graphics this scene depends on,
  with license intent.
- `vfx_notes` — any effect requirements (kept minimal; VFX serve story).

## Step 2 — Cut purposeless scenes

Any scene without a defensible purpose tag is CUT, not left ambiguous.
List every cut scene with its original text and the reason ("no purpose —
repeats beat from S04"). Every scene must earn its screen time; a scene
that only restates the narration in different words is a candidate for
merge with its neighbor.

## Step 3 — Verify coverage and rhythm

- Every narration line maps to a scene (no orphan audio).
- Check pacing: no stretch longer than ~20–30 seconds of same-method
  visuals without a change, unless the content justifies it.
- Verify the hook scene (S01) delivers the script's chosen hook visually.
- Confirm the payoff scenes land and nothing interrupts them.

## Step 4 — Output

Write the storyboard JSON to templates/storyboard-template.json (populated
for this project, saved into the project folder). Present a summary table:
scene id, purpose, method, duration. Report: total estimated runtime,
scenes cut, scenes flagged for unapproved characters or missing assets.

Offer next step: `/production-plan`.

Related: `/script`, `/production-plan`, `/animate`, `/vfx`.
