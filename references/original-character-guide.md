# Original Character Guide — The Character Design Department

This guide governs the design of original characters for the channel. The
non-negotiable: every character must be **original** — not a modification
of an existing IP's character, not "X but with different colors," not a
style-study of a recognizable design. This guide exists to produce designs
that pass the similarity review in `character-similarity-checklist.md` on
the first attempt.

## The pipeline at a glance

1. Concept brief (role, personality, channel function)
2. **Silhouette-first concepting** (thumbnail sketch pass)
3. Shape language decision
4. Palette design
5. Costume/accessory design
6. Expression system
7. Turnaround sheet
8. Similarity self-check
9. Creator approval → **LOCKED** → design bible + reference sheet

Templates: `character-profile.yaml`, `character-design-bible.md`,
`character-reference-sheet.json`, `character-consistency-report.md`.

---

## 1. Silhouette-first concepting

A strong character reads instantly in pure black silhouette. This is the
single best defense against accidental similarity — silhouettes expose when
a design is leaning on someone else's proportions and trademark shapes.

**Procedure:**
1. Sketch 6–10 thumbnail silhouettes per character (solid black, no
   interior detail). Explore extremes: tall, squat, wide, angular, round.
2. Test each silhouette: can you tell the character apart from any other
   character you know, at a glance, in under a second?
3. Check the silhouette against the *shapes of famous existing characters*
   from memory. If any silhouette reads as "that's basically [existing
   character]," discard it regardless of how good it looks.
4. Select 1–2 silhouettes; refine them before any detail work. Details
   never rescue a weak or derivative silhouette.

## 2. Shape language

Shapes communicate personality before costume or color. Choose a dominant
shape family deliberately and record it in the bible:

- **Circles/rounded forms:** approachable, friendly, soft, safe.
- **Squares/rectangles:** sturdy, reliable, stubborn, grounded.
- **Triangles/angular forms:** danger, speed, intelligence, instability.

**Rules:**
- Pick one dominant family plus at most one contrast family (contrast
  creates character: the round, gentle giant with one sharp detail).
- Record the rationale. "Triangles because he's fast" is a design rule a
  future artist can follow; "looked cool" is not.
- The silhouette test from step 1 should confirm the shape language is
  legible.

## 3. Palette design

- **2–3 primary colors** on the character at rest, plus 1–2 accents.
  More than five colors reads as noise at thumbnail size.
- Assign meaning: primary color = dominant trait; accent = the surprise or
  the sharp edge.
- **Value structure:** ensure light/mid/dark distribution so the character
  reads in grayscale. A character that turns to mush in grayscale will
  fail on screen.
- **Check against existing characters' palettes.** A near-identical
  color distribution on similar body areas (e.g. "red torso, blue limbs")
  to a famous character is a similarity flag even if the silhouette is
  original.
- Record exact hex values per element in the bible palette table.

## 4. Costume and accessory design

- Costume should follow from the character's role and biography — every
  costume element should have a "why" recorded in the bible.
- **The signature accessory:** one distinctive, memorable element that
  carries recognition (a tool, a piece of headgear, a marking). The
  signature accessory must be *original* — it is the most protectable and
  most comparable element of the design, so it receives the strictest
  similarity check.
- Avoid accessory combinations that echo known characters (e.g. particular
  hat + scarf + round glasses combos that read as a specific existing
  character).
- Design for repeated drawing: an accessory too complex to draw
  consistently will drift across scenes and fail the consistency report.

## 5. Expression systems

Define a mapping from emotions to concrete facial/body specifications
(see the expression table in `character-design-bible.md`):

- Cover at minimum: neutral, happy, sad, angry, surprised, afraid,
  focused, smug.
- Expressions must respect the shape language (an angular character's
  anger sharpens; a round character's anger compresses).
- Record **forbidden variations** — expressions or poses that contradict
  canon (e.g. "she never smirks" is a rule, not a mood).

## 6. Turnaround sheets

Produce reference views: **front, side, back, three-quarter** at minimum.
- Fixed proportions: record head-heights, limb lengths as measurements in
  `character-reference-sheet.json`.
- Consistent detail placement: accessory position, markings, seams.
- The turnaround is what animators copy — errors in it propagate to every
  scene and surface later in the consistency report.

## 7. The similarity self-check (before requesting approval)

Run `character-similarity-checklist.md` fully, against every existing
character the design could plausibly evoke. Self-check honestly:

- Compare silhouette, palette, costume, signature accessory, proportions,
  and mannerisms — not just overall vibe.
- If any single element is a near-match to a known character, redesign
  that element before submitting for approval.
- Document the check: which IPs were compared, what the verdict was, and
  the date. This record goes in `character-profile.yaml`.

## 8. Approval and locking workflow

- Status flow: **DRAFT → PENDING_APPROVAL → APPROVED (locked)**.
- The creator reviews the design, turnaround, and similarity record, then
  approves explicitly. The plugin never self-approves.
- Once APPROVED, the design is **locked**: the bible, reference sheet, and
  palette are frozen. Any change requires new explicit authorization and
  appends to the change history — approved designs are never silently
  replaced.

## 9. Consistency rules (after lock)

- Every scene using the character copies proportions, palette, and
  accessory placement from the reference sheet — never from memory or
  from a previous scene's output.
- After animation/VFX, run the consistency check
  (`character-consistency-report.md`): per-scene deviations recorded with
  severity and fix.
- Blocking deviations (wrong palette, missing signature accessory,
  off-proportion) must be fixed before final render.
- The bible's DO/DON'T rules are binding for all future art, thumbnails,
  and merchandise-style assets.

## Common failure modes

- Designing from a screenshot of an existing character "for reference" —
  this contaminates the design. Concept from silhouettes and words only.
- "It's a parody" as a justification for a near-copy — parody is a legal
  judgment the plugin never makes. See `asset-licensing-guide.md`.
- Skipping the self-check because "it's clearly original" — clear to you
  is the minimum, not the standard.
- Changing a locked palette mid-production "just for this scene" — this
  is exactly what the consistency report exists to catch.
