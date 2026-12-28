---
description: Independent IP-similarity review of a character — APPROVED_FOR_USE / REVISE / REJECT
argument-hint: <character name or design path>
---

# character-similarity-check

Run the independent similarity review for: **$ARGUMENTS** (a character name with a bible in `characters/<name>/`, or a direct path to design materials)

If `$ARGUMENTS` is empty, ask which character to review (list characters found in `characters/`), or for the design path if reviewing an in-progress design.

## Goal

An adversarial, systematic comparison of the character against well-known IP before the design is used in production. The reviewer's job is to find resemblance, not to justify the design. **Never rubber-stamp** — a review that finds zero concerns on a first pass for an archetype-adjacent character was not done honestly.

## Steps

1. Gather the design materials: `character-design-bible.md`, concept brief, silhouette/palette specs, expression specs if they exist.
2. Delegate to the **character-review-agent** — deliberately independent from whoever designed the character — with instructions to:
   - Enumerate well-known characters occupying the same archetype space (mentor figures, mascots, comic-relief sidekicks, whatever fits) and name them specifically.
   - Compare across dimensions: **silhouette** (shape of the outline), **shape language** (geometric vocabulary), **palette** (color combinations and placement), **facial features** (eye/mouth/proportion signatures), **costume/iconography** (distinctive items), **personality/voice** (behavioral overlap).
   - For each comparable IP, record: the specific shared elements, and the specific differentiating elements. If differentiators are weak ("different hat" is not differentiation), say so.
   - Assess the overall gestalt: would a casual viewer, seeing one frame, think of a specific existing character?
3. Issue a verdict with specifics:
   - **APPROVED_FOR_USE** — no material resemblance; list the closest comparables and why they don't reach the threshold. Requires named comparables and reasoning, not a bare approval.
   - **REVISE** — specific elements too close; list each element, the IP it echoes, and a concrete rework direction. Loop back to `/character-design` for the rework, then re-run this check.
   - **REJECT** — the core design is derivative; restart design with different fundamentals.
4. Record the verdict in the character's folder as `characters/<name>/similarity-review.md` with date and reviewer reasoning.

## Guardrails

- A bare "APPROVED" with no named comparables and no reasoning is invalid — reject it and re-run.
- The review must be done by **character-review-agent**, not by the designing agent reviewing itself.
- Similarity concerns also gate production: an unresolved REVISE/REJECT blocks character use in final renders.

## Deliverable

`characters/<name>/similarity-review.md` — the comparison table (per-IP, per-dimension), the verdict with full reasoning, and required rework items if any. End with the clear verdict line and next step (proceed to production / rework via `/character-design`).
