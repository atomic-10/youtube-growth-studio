---
description: Create or update a character's design bible — the locked reference for all production
argument-hint: <character name>
---

# character-bible

Produce or update the design bible for: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user which character (list any existing `characters/*/character-design-bible.md` files first), or whether they want to start a new design via `/character-design`.

## Goal

The design bible is the single source of truth for how a character looks, moves, and behaves — every downstream command (storyboard, animation, consistency checks) defers to it. A bible that leaves room for interpretation will produce inconsistent characters across videos.

## Steps

1. Check whether `characters/<name>/character-design-bible.md` exists:
   - **Exists** → this is an update. Ask what's changing and why. Any change to locked visual rules requires explicit user approval, recorded with a date in the bible's revision log.
   - **Doesn't exist** → confirm the character has a completed design from `/character-design` (concept brief, silhouettes, palette). If not, route back to `/character-design` first — bibles are written from approved designs, not invented on the spot.
2. Delegate bible writing to the **character-design-agent** with the approved design materials. The bible must contain, following `templates/character-design-bible.md`:
   - **Biography**: who they are, backstory (only what's canonical for the channel), role in videos
   - **Personality**: core traits, how they'd react in N example situations (drives voice and animation choices)
   - **Visual rules**: silhouette description, shape language, proportions (head-to-body ratio, limb specs), exact palette with **hex values** per area (skin/hair/clothing/accent), line weight and style
   - **Costume spec**: every garment/accessory itemized with colors, materials, and rules (what they always wear; what they never wear)
   - **Do / Don't**: explicit production rules — e.g., "DO keep the silhouette readable at 200px", "DON'T change eye proportions", "DON'T put them in outfits not listed here without approval"
   - **Reference paths**: pointers to reference art files in `characters/<name>/`
3. Ensure palette values are exact hex, not descriptions ("warm blue" is not a spec).
4. Save the bible. If newly created, record the user's approval and date.

## Guardrails

- The bible never contradicts the approved design; where the design was ambiguous, the bible asks the user, it doesn't guess.
- Updates to locked rules need explicit user approval — no silent drift.

## Deliverable

`characters/<name>/character-design-bible.md` — complete per the section list above, with reference paths and an approval/revision log. End by recommending `/character-expressions` (to extend the bible) or `/character-similarity-check` (if not yet independently reviewed).
