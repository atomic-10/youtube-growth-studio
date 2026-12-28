---
description: Start the character design workflow — silhouette-first, originality-checked, approval-gated
argument-hint: <character concept>
---

# character-design

Design the character: **$ARGUMENTS** (a concept, e.g. "a grumpy old lighthouse keeper who narrates history videos")

If `$ARGUMENTS` is empty, ask the user for the character concept, its role in videos (host, sidekick, antagonist), and the channel's tone before proceeding.

## Goal

Create an original character design through a disciplined workflow: silhouette first, shape language second, palette third — with an originality self-check against well-known IP at every stage, and **no design is locked without explicit user approval**.

## Steps

1. Delegate to the **character-design-agent** with the concept, role, and channel tone. Workflow phases:

   **Phase 1 — Concept brief**: role, personality core, target emotional effect on viewers, and any narrative constraints. Written to `characters/<name>/concept-brief.md`.

   **Phase 2 — Silhouette-first design**: produce silhouette explorations (described as text specs and/or SVG sketches) — 4–6 distinct silhouette options. Test: is the character recognizable from silhouette alone? Distinct silhouette = distinct character.

   **Phase 3 — Shape language**: assign deliberate shape vocabulary (circles = friendly/soft, squares = stable/stubborn, triangles = dynamic/threatening, etc.) consistent with personality. Explain every major shape choice.

   **Phase 4 — Palette**: limited palette (3–5 core colors) with exact hex values, chosen for channel legibility (works at thumbnail size, survives compression, distinct from the channel's existing visuals).

   **Phase 5 — Originality self-check**: before presenting anything to the user, the agent must compare the design against named well-known IP (list specific franchises/characters checked — e.g., the obvious candidates for this archetype) and document what differentiates the design. If any element reads as derivative of a specific named character, rework it before presenting.

2. Present the design package to the user: silhouettes, shape rationale, palette with hexes, and the originality self-check notes.
3. **Approval gate**: ask the user explicitly whether to approve and lock the design. If approved, save as `characters/<name>/character-design-bible.md` (via `/character-bible`) and record the approval. If not, iterate on feedback — do not lock.
4. After approval, run `/character-similarity-check` as the independent second gate before the design is used in production.

## Guardrails

- A design is never "locked" implicitly or by the agent's own judgment — only by explicit user approval.
- The originality self-check names the specific IP compared against; vague "it feels original" is not a check.

## Deliverable

The design presentation (silhouette options, shape language, palette hexes, originality notes) and, on explicit approval, `characters/<name>/character-design-bible.md` with the approval recorded. End by recommending `/character-similarity-check` before any production use.
