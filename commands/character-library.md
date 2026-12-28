---
description: List and manage the character library — approval status, bibles, and project usage
argument-hint: [none or filter]
---

# character-library

Show the character library. Optional filter: **$ARGUMENTS** (e.g., a character name, "unapproved", "approved", or a project name)

## Goal

One command to see every character the channel owns: design status, where the files are, and where each character has been used. This prevents silent drift (using a character without an approved bible) and duplicate design work.

## Steps

1. Scan `characters/` for all character folders. For each, gather:
   - **Name** and one-line concept (from the concept brief or bible)
   - **Design status**: `approved & locked` / `in design` / `similarity REVISE/REJECT` — derived from the bible's approval record and `similarity-review.md` verdict
   - **File paths**: `character-design-bible.md`, `expressions.md`, `rig-plan.md`, `similarity-review.md`, reference art — noting which exist and which are missing
   - **Usage**: search the workspace's project folders (storyboards, scripts, checklists) for references to this character; list projects where they appear
2. Apply the filter if given (name, approval status, or project).
3. Present as a table plus per-character detail for anything the filter highlights.
4. Flag problems:
   - Characters **used in a project** but **not approved/locked** → "blocked for final production" warning with the character and projects listed
   - Characters approved but **missing** `similarity-review.md` → recommend `/character-similarity-check`
   - Characters with a bible but no `expressions.md` or `rig-plan.md` → note as production gaps
   - Orphaned characters (never used) → candidates for archive
5. Offer the relevant follow-up command for each flagged item.

## Guardrails

- This is a read/report command — it does not modify designs or approvals.
- Usage detection is from files it can actually find; if a project folder lives outside the workspace, say so rather than guessing.

## Deliverable

The character library table (status, paths, usage per character) with flagged problems and a recommended next command for each. If the library is empty, say so and recommend starting with `/character-design`.
