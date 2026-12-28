---
description: Show resumable production state — checkpoints, blockers, and the next actionable step
argument-hint: [project folder]
---

# production-status

Report the resumable production state for: **$ARGUMENTS** (a project folder)

If `$ARGUMENTS` is empty, scan the workspace for project folders containing a `production-checklist.md` and either (a) list them for the user to pick, or (b) if exactly one is active, report on it.

## Goal

Make production fully resumable: at any time, this command answers "where am I, what's blocked, and what do I do next?" by reading `production-checklist.md` — the single source of truth written and maintained by `/production-plan` and every production command.

## Steps

1. Read `production-checklist.md` in the project folder. If it doesn't exist, report that no production plan exists and recommend `/production-plan` (after noting which inputs exist: script? storyboard?).
2. Cross-check the checklist against reality — verify claimed artifacts actually exist on disk (e.g., a step marked "done" for scene 3's animation: does `assets/scenes/s03/` contain the asset?). Report any discrepancy ("checklist says done, file missing") prominently — stale checklists are worse than none.
3. Summarize by phase (from `templates/production-checklist.md` structure):
   - **Done** — completed steps with their artifact paths
   - **In progress** — started but unfinished, with what's left
   - **Blocked** — each blocker, its reason, and what would clear it (missing tool, unresolved license, missing approval, failed QC)
   - **Not started** — briefly
4. Highlight **gates**: any checkpoint awaiting user action (storyboard sign-off, preview approval, character locks, final-render approval) — these are usually the real "next step".
5. Determine and state **the single next actionable step**: the specific command to run (e.g., "run `/video-qc` on `renders/preview-2026-06-01-v2.mp4`") or the user decision needed. If multiple independent steps are possible, list them in recommended order but still name one as first.

## Guardrails

- Report from the checklist plus on-disk verification — never reconstruct status from memory of a prior session.
- Never mark anything done that isn't verified done, and never clear a gate on the user's behalf.

## Deliverable

A status report: phase summary (done / in-progress / blocked / not-started), discrepancies between checklist and disk, open gates awaiting the user, and the clearly named next actionable step with its command. No file changes unless the user asks to update the checklist.
