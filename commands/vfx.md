---
description: Apply VFX to a scene or timeline using FFmpeg/Remotion with documented filters
argument-hint: <scene/timeline path>
---

# vfx

Apply visual effects to: **$ARGUMENTS** (a scene asset under `assets/scenes/`, a timeline file, or a storyboard scene ID)

If `$ARGUMENTS` is empty, ask the user which scene asset or timeline to effect, and what effect they want.

## Goal

Add compositing and effects that serve the storyboard's `visual_description` — using FFmpeg or Remotion (if installed) with fully documented, reproducible filter chains. Every effect must be re-runnable from its documented command.

## Steps

1. Read the storyboard scene(s) for the target: what the visuals should convey, any `vfx` annotations from the script's production notes.
2. **Capability check**: verify FFmpeg (`ffmpeg -version`) and, if the plan calls for it, Remotion (`npx remotion --version`) are actually installed. If the requested effect needs a tool that isn't installed (e.g., a Blender-only simulation), say so and propose the closest FFmpeg-achievable equivalent — do not claim the missing tool works.
3. Delegate to the **vfx-agent** with the scene asset, storyboard spec, and verified tool list. Typical effect repertoire:
   - **FFmpeg filters**: color grading (`eq`, `colorbalance`, `curves`), motion (`zoompan`, `rotate`), compositing (`overlay`, `blend`), transitions (`xfade`), text/graphics (`drawtext`), masks and alpha (`alphamerge`, `chromakey`), grain/glow (`noise`, `gblur` + `blend`).
   - **Remotion** (if installed): programmatic motion graphics, data-driven overlays, kinetic typography.
4. **Document every filter chain** in the scene's asset folder as `vfx-recipe.md`: the exact command(s), filter order, parameter values, and the reasoning. Anyone must be able to re-run or tweak it.
5. Render a low-res preview of the effected scene and show the user before applying at production resolution.
6. On approval, write the production-res output into `assets/scenes/<scene_id>/` (versioned filenames — never overwrite an approved render) and update `production-checklist.md`.

## Guardrails

- Versioned outputs only; approved work is never overwritten.
- Never fabricate capability: if the effect can't be done with installed tools, that goes in the report.

## Deliverable

The effected scene asset(s) plus `vfx-recipe.md` with exact reproducible commands, preview approved by the user, checklist updated. End with next recommended command.
