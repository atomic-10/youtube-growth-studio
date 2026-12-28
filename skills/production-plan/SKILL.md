---
name: production-plan
description: Creates the production plan and production checklist - asset list, per-scene render plan with an honest tool-availability check, audio plan, checkpoints, and estimates. Requires explicit approval before any expensive render. Use after the storyboard is done.
---

# Production Plan

Turn the storyboard into an executable, resumable production plan plus a
production-checklist.md (templates/production-checklist.md). The plan must
honestly reflect what tools are actually installed — never claim a tool
works that isn't installed.

## Input

- Populated storyboard JSON (from `/storyboard`).
- The project folder (working directory for all assets and renders).

## Step 1 — Detect installed capabilities (actually check)

Run real checks, record results in the plan, and never assume:

- **FFmpeg/FFprobe**: `ffmpeg -version`, `ffprobe -version`.
- **Blender**: `blender --version` (or common install paths).
- **Remotion**: check for a package.json with remotion dependency and
  `npx remotion versions` / node_modules presence.
- Any other tool the storyboard's visual_method implies (image tools,
  screen recorders).

For each: installed (with version) / NOT INSTALLED. If a storyboard scene
needs a tool that is NOT installed, choose the simplest installed
alternative or flag the scene as blocked — do not plan around a tool that
isn't there.

## Step 2 — Asset list

For every scene: required assets (imagery, footage, fonts, music, SFX,
approved character references), where each comes from, and its license
status (owned / licensed / public-domain / needs-attribution / MISSING).
Missing assets become checklist items with a proposed source. No asset
enters render with an unknown license.

## Step 3 — Render plan (per scene)

For each scene choose ONE method, preferring the simplest tool that serves
the story:

- Title cards / diagrams / simple motion → FFmpeg or Remotion (if installed).
- Character animation or 3D → Blender (only if installed); otherwise
  propose an alternative and note the tradeoff.
- Screen capture / live-action → capture task, not render.

Record per scene: tool (verified installed), input assets, output file,
expected resolution/fps, and complexity class (cheap / moderate /
expensive). Expensive renders require the creator's explicit approval
before running — list which scenes are expensive and why.

## Step 4 — Audio plan

Reference `/audio-design` for the 6-layer plan; here, record: narration
recording plan (who records, mic notes, room), music/SFX sources with
licenses, and the mixdown target (-14 LUFS). Narration is typically
recorded by the creator — schedule it as a checklist item.

## Step 5 — Checkpoint scheme (resumability)

Define checkpoints so production survives interruptions:

- Directory layout: `assets/`, `scenes/`, `previews/`, `renders/`,
  `audio/`, `checkpoints/`.
- After each completed scene render: save a checkpoint entry (scene id,
  output file, tool version, hash) to the checkpoint file.
- Every skill that renders checks the checkpoint file first and skips
  already-completed scenes.
- A crash or restart must never require redoing completed work.

## Step 6 — Estimates

Estimate disk usage (sum of asset + intermediate + final sizes, at rough
bitrate math) and wall-clock time (per-scene render estimates, clearly
labeled as estimates — not fabricated precision). If an estimate is
unreliable, say which part and why.

## Output

- production plan (in the project folder)
- completed templates/production-checklist.md copy as the project's
  production-checklist.md, with every item checkable and owners assigned
  (creator vs. plugin).
- End by listing the expensive renders and asking for explicit approval
  before ANY of them run.

Next steps: `/animate`, `/vfx`, `/audio-design`, `/edit-video`.

Related: `/storyboard`, `/render-preview`, `/render-final`.
