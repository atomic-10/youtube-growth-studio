---
description: Verify character appearances in a project match approved designs; blocks final production if not
argument-hint: <project or storyboard path>
---

# character-consistency-check

Check character consistency across: **$ARGUMENTS** (a project folder, or a path to `storyboard/storyboard.json`)

If `$ARGUMENTS` is empty, ask for the project folder (or storyboard path) to check.

## Goal

Ensure every appearance of every character in this project matches its approved, locked design bible — and that approved reference assets actually exist. Inconsistent characters erode channel identity; missing approved references block final production outright.

## Steps

1. Identify all characters appearing in the storyboard (scene `characters` fields, script mentions). For each:
   - Does `characters/<name>/character-design-bible.md` exist, and is it recorded as **approved/locked**?
   - Do the reference assets it points to exist in `characters/<name>/`?
   - Has `/character-similarity-check` returned APPROVED_FOR_USE (check `similarity-review.md`)?
2. Delegate the visual comparison to the **character-consistency-agent**: for each scene asset featuring a character (and the storyboard's visual descriptions), compare against the bible's visual rules — proportions, palette hexes, costume spec, silhouette, expression fidelity. Report per scene:
   - **MATCH** — consistent with bible
   - **DEVIATION** — specific discrepancy (e.g., "scene 4: jacket is `#3A5F8A`, bible specifies `#2C4A73`")
   - **MISSING REFERENCE** — no approved art exists to compare against
3. Triage deviations: art-interpretation nuance (fixable with a note) vs. genuine design drift (asset must be redone or bible updated via approved change).
4. Apply the blocking rule:
   - **Any character lacking an approved bible or approved reference assets → final production is BLOCKED.** `/render-final` will not proceed for this project until resolved.
   - Unresolved DEVIATIONs on locked features also block, unless the user explicitly approves a bible update (which is itself an approval-gated change).
5. Save the report and update `production-checklist.md` (character phase status, any blockers).

## Guardrails

- The check defers to the bible, never the reverse — assets don't redefine the character.
- Missing approved references are reported as blockers, never waved through for convenience.

## Deliverable

`qc/character-consistency-<date>.md` — per-character, per-scene results (MATCH/DEVIATION/MISSING REFERENCE), blocker determination, and required fixes. End with the explicit statement: production may proceed / final production is BLOCKED until listed items are resolved.
