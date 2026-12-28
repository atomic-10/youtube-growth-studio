---
description: Pre-publish gate — verify everything is ready; publishing itself is always manual
argument-hint: <project folder>
---

# publish-check

Run the pre-publish gate for the project at: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user for the project folder before proceeding.

## Goal

Verify the video and its package are genuinely ready to publish. This is a checklist gate, not an upload tool. **The plugin never publishes or uploads — publishing on YouTube is always a manual action by the creator.** This command ends with that reminder, every time.

## Gate checks

1. **Final render exists and is verified**: `renders/final-*.mp4` present, ffprobe-verified, and recorded as complete in `production-checklist.md`. No final render → stop with instructions.
2. **QC passed**: latest `qc/qc-*.md` report has no open FAIL items; unresolved WARNINGs listed for the user's judgment.
3. **Render gate trail intact**: preview approval and final-render approval recorded in the checklist (dates + confirmations). Missing approvals are a blocker — reconstructing them after the fact is not allowed.
4. **Licensing cleared**: every cue in `audio/cue-sheet.md` shows `cleared` or `n/a (original)`; any stock/b-roll assets referenced by scenes have documented licenses. Any `unresolved` → blocker.
5. **Claim integrity**: sweep the final script, description, and titles — no UNVERIFIED/DISPUTED claim presented as fact anywhere the viewer will see.
6. **Characters**: approved design bibles exist for all featured characters; `/character-consistency-check` passed on the final assets.
7. **Metadata package complete**: `packaging/metadata-package.md` exists with titles, description, chapters; the creator has picked a title and thumbnail.
8. **Policy sanity**: content clear of obvious policy risks (check the research report's policy notes) — flagged, not adjudicated.

## Report

Produce `publish/publish-checklist.md`: each gate PASS/BLOCKED with specifics. If all gates pass, present the final go/no-go summary to the user: video path, chosen title, chosen thumbnail, description — ready to upload by them.

## Guardrails

- Never offer to upload, schedule, or "handle" publishing — not via API, not via browser, not "just this once."
- If any gate is blocked, the deliverable is the blocker list and what clears each one.

## Deliverable

`publish/publish-checklist.md` with per-gate results and either a "ready — upload manually" summary (with the exact file path and chosen metadata) or the complete blocker list. End with the explicit reminder: **publishing is manual; this plugin never uploads.**
