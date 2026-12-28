# Character Similarity Checklist — Step-by-Step IP Review

A mandatory review before any character design can move to
PENDING_APPROVAL, and again before final render of any video featuring the
character. Purpose: prevent designs that are confusingly similar to
existing copyrighted/trademarked characters.

**This checklist is an internal originality safeguard, not a legal
opinion.** It never issues legal verdicts ("this is infringement" or "this
is fair use" are never claimed). Its two outcomes are workflow verdicts:
REVISE or REJECT.

## Inputs required

- The character design at review stage: silhouette(s), palette table,
  costume spec, signature accessory, proportions, mannerism list.
- The candidate list of existing characters it could evoke: compile from
  (a) the designer's own knowledge, (b) the channel's niche ("characters
  popular in engineering YouTube"), (c) any character the creator or a
  reviewer named.
- Reference images or detailed written descriptions of the existing
  characters, from memory or creator-supplied material. Do not fetch
  copyrighted images into the project unless licensing is separately
  handled; written descriptions suffice for comparison.

## Step 1 — Compile the comparison set

List every existing character with meaningful recognition in the niche or
general pop culture that shares any of the following with the candidate:
broad role (mascot, mentor, robot, animal), medium (2D cartoon, 3D,
chibi), or any single design element. Minimum 3 comparisons; if the
designer cannot think of 3, ask whether the design is engaging with the
genre at all, and note that the comparison set was thin.

## Step 2 — Element-by-element comparison

For each existing character in the set, compare on all six elements. Score
each element: **DISTINCT / SIMILAR / NEAR-MATCH**.

| Element | What to compare |
|---|---|
| **Silhouette** | Outline only: head shape, body proportion extremes, distinctive protrusions (ears, hair, tools), overall gesture. Would a black-ink version be confused at a glance? |
| **Palette** | Color hues, their distribution on body areas, value structure. Same hue in a different distribution is SIMILAR, not NEAR-MATCH. |
| **Costume** | Garment types and combinations, era/style, level of detail. |
| **Signature accessory** | The single most memorable element. This is the highest-scrutiny item: an accessory matching a famous character's iconic item in type AND placement is a NEAR-MATCH even if everything else differs. |
| **Proportions** | Head-to-body ratio, limb length, eye size relative to face — the "recipe" of the body. |
| **Mannerisms** | Signature poses, catchphrases, movement patterns, verbal tics. Behavior is part of a character's identity. |

## Step 3 — The gestalt judgment

After element scoring, judge the overall impression: would a viewer
familiar with the existing character, seeing yours for two seconds,
assume they were related? The gestalt can fail even when no single element
is a NEAR-MATCH — a combination of SIMILAR scores across silhouette +
palette + accessory can add up to "recognizably evokes X." Trust that
judgment and record it.

## Step 4 — Assign the verdict

**PASS (document and continue):**
- All six elements DISTINCT across the whole comparison set, and gestalt
  reads as unrelated. Record verdict, comparison set, date, reviewer.

**REVISE (fix specific elements, re-run from Step 2):**
- Any single element NEAR-MATCH → redesign that element (not a recolor —
  a redesign), then re-run the full checklist.
- Gestalt failure with no single NEAR-MATCH → identify which element
  combination creates the echo; break the strongest link (usually
  silhouette or accessory), re-run.
- Two consecutive REVISE rounds failing on the same element → the concept
  itself is anchored to the existing character; escalate to REJECT.

**REJECT (discard the design direction):**
- The design is recognizably "existing character, modified" — any framing
  of it as a homage, parody, or gender/age-swap of an existing character
  is rejected: parody determinations are legal judgments this plugin never
  makes, and modified-copy designs carry real risk regardless of intent.
- The designer's stated concept is "X but ___" where X is an existing
  character.
- Three failed REVISE rounds, or the creator declines to revise.

## Step 5 — Document the verdict

Record in `character-profile.yaml` (similarity-check record):

```
similarity_check:
  date: YYYY-MM-DD
  compared_against: [list of existing characters]
  element_scores: silhouette/palette/costume/accessory/proportions/mannerisms
  verdict: PASS | REVISE | REJECT
  reviewer: (who ran the check)
  notes: (what was changed and why, for REVISE rounds)
```

## Boundaries of this checklist

- It checks **character design similarity only** — it does not clear
  music, footage, fonts, or story premises (see `asset-licensing-guide.md`).
- A PASS verdict means "no confusing similarity found by this process."
  It is not a clearance, a trademark search, or legal advice. If the
  creator intends commercial use beyond YouTube with real exposure, they
  should seek their own professional review — flag this when relevant.
- The comparison relies on the knowledge available in the room. An unknown
  existing character can still collide; the date-stamped record of an
  honest process is the mitigation.
