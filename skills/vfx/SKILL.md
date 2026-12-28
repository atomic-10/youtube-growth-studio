---
name: vfx
description: Adds visual effects to scenes using FFmpeg filter graphs or Remotion, documents every filter in the timeline, refuses effects that need uninstalled paid tools, and offers free alternatives. Use when a scene needs compositing, color, motion effects, or cleanups.
---

# VFX

Apply visual effects to storyboard scenes using only tools that are
actually installed. Every filter is documented. Effects serve the story —
if an effect doesn't clarify, emphasize, or transition, it's decoration
and gets cut.

## Step 0 — Detect capabilities (actually check)

- `ffmpeg -version` — FFmpeg is the primary VFX engine (filter graphs).
- Remotion: verify installation as in `/animate` (package.json +
  `npx remotion versions`).
- Blender: `blender --version` (compositor nodes for advanced cases).

If a requested effect requires an uninstalled paid tool (e.g. commercial
compositing/suite software), REFUSE that path explicitly: name the tool,
say it is not installed, and offer a free alternative achievable with
FFmpeg/Remotion/Blender — or propose simplifying the effect. Never claim
an uninstalled tool was used, and never fake an effect's output.

## Step 1 — Scope the effects

From the storyboard's `vfx_notes` (and creator requests), list effects per
scene. For each, classify:

- **Story-serving** (directs attention, sells a beat, fixes a capture
  problem) — proceed.
- **Decorative** — challenge it; cut by default unless the creator insists.
- **Infeasible with installed tools** — offer the alternative ladder below.

## Step 2 — Build effects with FFmpeg filter graphs

Prefer FFmpeg for: color correction (eq, curves, colorbalance), crop/scale/
rotate, speed ramps (setpts), fades, overlays (overlay with alpha), masks
and split-screens, blur/pixelate for redaction, stabilization (vidstab if
compiled in — CHECK: `ffmpeg -filters | findstr vidstab`; if absent, say
so), text animations, transition wipes/glitches (xfade), chroma-key
(colorkey/chromakey), noise/grain, vignette.

Rules:
- Build the filtergraph incrementally; test on a short segment before the
  full scene.
- One filter chain per scene, documented.

## Step 3 — Document every filter in the timeline

Maintain a vfx-log (per scene): scene id, input file, the EXACT
filtergraph string, parameters and why each was chosen, output file, and
a before/after preview pair path. This log is part of the project record —
undocumented effects are redo effects. The log feeds `/edit-video` and
`/video-qc`.

## Step 4 — Versioned outputs, checkpoints

Write VFX output as new versioned files (S07_vfx_v1.mp4); never overwrite
the source scene render. Update the production checkpoint file after each
completed scene so work is resumable. Preview at low resolution before
final (same rule as `/animate`).

## Step 5 — Output

Report per scene: effect applied, filtergraph used, preview path, final
output path, and any refused effects with the free alternative chosen.
Flag anything the creator should eyeball (keying edges, banding, text
legibility).

Related: `/animate`, `/edit-video`, `/video-qc`.
