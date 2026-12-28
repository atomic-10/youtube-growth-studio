---
description: Build the character's expression and emotion system with an expression sheet checklist
argument-hint: <character name>
---

# character-expressions

Build the expression/emotion system for: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask which character. List existing `characters/*/character-design-bible.md` files to choose from; if the character has no bible, route to `/character-bible` first — expressions extend a locked design, they don't invent one.

## Goal

Define exactly how the character expresses emotions, so that any scene animated by any method (or any agent, in any future video) shows the same character feeling the same thing the same way. This becomes an extension section of the design bible.

## Steps

1. Read the character's design bible: personality traits, shape language, visual rules. Expressions must be consistent with both — a "grumpy" character's smile still uses their established mouth/eye geometry.
2. Delegate to the **character-design-agent** to map the character's emotional range to concrete visual specs. For each emotion in the character's repertoire (cover at minimum: neutral, happy, sad, angry, surprised, fearful, disgusted, determined, plus channel-specific ones like "smug", "confused", "plotting"), specify:
   - **Facial language**: eyebrow position/angle, eye shape (openness, lid direction, pupil size), mouth shape (curve, openness, corner direction), any established-feature changes
   - **Body language**: posture, lean, hand/arm position, energy level
   - **Intensity variants**: mild / strong versions where useful
   - **Anti-patterns**: what this emotion must NOT look like for this character
3. Build the **expression sheet checklist** (per `templates/expression-sheet.md`): every emotion listed as a required sheet entry, with the spec for each — so the sheet can be produced and verified piece by piece. Note which emotions are actually needed by upcoming scripts/storyboards vs. full coverage.
4. Check feasibility with the character's rig plan (`/character-rig-plan` output, if it exists): if the planned animation method can't achieve a specified expression (e.g., FFmpeg static layers can't do eyebrow micro-movement), flag it and offer a simplified variant of that emotion the method CAN achieve. Don't spec expressions no available tool can render.
5. Save as `characters/<name>/expressions.md` and link it from the design bible. Expression specs are design extensions — changes to locked features still require user approval.

## Guardrails

- Every expression spec references the bible's locked geometry and palette — no new features invented for expressions.
- Flag any spec the available tooling cannot render, and propose the achievable variant.

## Deliverable

`characters/<name>/expressions.md` — the emotion-to-visual-spec map (facial + body per emotion, with anti-patterns) plus the expression sheet checklist. End by recommending `/character-rig-plan` (if not done) and noting which emotions upcoming storyboards will need first.
