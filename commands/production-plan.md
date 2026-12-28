---
description: Create a resumable production plan and checkpoint checklist for a video project
argument-hint: <video/project folder>
---

# production-plan

Build a production plan for the project at: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user for the project folder (or the script/storyboard to seed a new one), then create the folder structure if needed.

## Goal

Turn the script and storyboard into a step-by-step, resumable production plan with explicit checkpoints. Production must be interruptible at any point and resumable without lost work — the checklist is the source of truth for `/production-status`.

## Steps

1. Inventory the project folder: script (`script/`), storyboard (`storyboard/storyboard.json`), characters (`characters/`), research (`research/`). Note what exists and what's missing.
2. Delegate planning to the **orchestrator-agent** with the inventory. Produce a phased plan following `templates/production-checklist.md`:
   - **Phase 1 — Pre-production**: script approved, audit passed, storyboard validated, character bibles approved for any featured character
   - **Phase 2 — Audio**: VO recorded/synthesized, music/SFX licensed and cue sheet done (`/audio-design`)
   - **Phase 3 — Visuals**: scenes animated/VFX'd per storyboard method (`/animate`, `/vfx`)
   - **Phase 4 — Assembly**: timeline built and assembled (`/edit-video`)
   - **Phase 5 — Preview & QC**: `/render-preview`, `/video-qc` passed
   - **Phase 6 — Final**: user approval recorded, `/render-final`, `/publish-check`
3. For every step in the checklist, record: status (`done` / `in-progress` / `blocked` / `not-started`), the command or agent that performs it, inputs required, and output artifacts.
4. Mark **checkpoints** — points where work must stop until explicit user approval or a QC pass: storyboard sign-off, preview approval before `/render-final`, character design locks, any paid-API or paid-asset usage.
5. Save the checklist as `production-checklist.md` in the project folder root — this file is what `/production-status` reads; keep its format exact.

## Guardrails

- Never plan final render or publish steps as auto-proceeding; they are gated checkpoints requiring the user's explicit approval, recorded in the checklist.
- If a needed capability is missing (tool not installed, no API credentials), mark the dependent steps `blocked` with the reason — never assume availability.

## Deliverable

`production-checklist.md` in the project folder (phased, checkpointed, status-tracked) plus a short summary to the user of phase order, gate locations, and the first actionable step. Recommend `/production-status` as the way to resume any time.
