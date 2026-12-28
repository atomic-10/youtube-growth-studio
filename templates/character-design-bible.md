# Character Design Bible — [CHARACTER NAME]

- **Bible version:** v1.0
- **Created:** [date]
- **Approved:** [who, when] — status: **APPROVED (LOCKED)**
- **Reference sheet:** [path to character-reference-sheet.json]
- **Profile:** [path to character-profile.yaml]

> **Rule of this document:** once approved, this design is LOCKED.
> Changes require new explicit authorization and are appended to the
> change history at the end of this document. Approved designs are never
> replaced or silently modified.

---

## 1. Overview

[2–4 sentences: who the character is, their role on the channel, and
the one-sentence reason a viewer will remember them.]

## 2. Canon biography

[The character's background as canon: origin, history, skills,
relationships to other characters. Every costume element in §5 must
trace to something in this biography.]

## 3. Personality

- Core traits: [...]
- Contradictions that make them interesting: [...]
- What they never do (these feed the forbidden-variations list): [...]

## 4. Visual identity summary

- **Silhouette:** [reads as "X" — must pass the pure-black thumbnail test]
- **Shape language:** [dominant family + contrast family, with rationale]
- **Mannerisms:** [signature gestures/movements; part of identity]

## 5. Palette (canonical — all art uses these exact values)

| Element | Hex | Meaning |
|---|---|---|
| [primary 1] | [#RRGGBB] | [dominant trait] |
| [primary 2] | [#RRGGBB] | |
| [accent] | [#RRGGBB] | [the surprise/sharp edge] |
| [neutral/base] | [#RRGGBB] | |

- **Grayscale test:** [record of the check — character must read in value]
- **Palette echo check:** [record that the distribution was checked against
  known existing characters — no near-match of color placement]

## 6. Costume details

| Item | Spec | Why (biography tie-in) |
|---|---|---|
| [garment] | [cut, color ref, construction detail] | [...] |
| [signature accessory] | [description, placement, material] | [...] |

- **Signature accessory is canon-locked.** It is the highest-scrutiny
  element of the design and the first thing a consistency check verifies.

## 7. Expression mapping (emotion → spec)

| Emotion | Face spec | Body spec | Notes |
|---|---|---|---|
| neutral | [eye/eyebrow/mouth spec] | [posture] | default reference |
| happy | | | |
| sad | | | |
| angry | | | respects shape language (angular sharpens / round compresses) |
| surprised | | | |
| afraid | | | |
| focused | | | |
| smug | | | — if character never smirks, list under forbidden |

## 8. DO / DON'T rules

**DO**
- [rules every artist/animation tool must follow: proportions, palette
  usage, accessory placement, shape language]

**DON'T**
- [forbidden variations: expressions/poses/attire that contradict canon]
- [forbidden: changing palette for a single scene]
- [forbidden: adding/removing the signature accessory without authorization]

## 9. Usage rules for tools

- Scenes copy proportions, palette, and accessory placement **from the
  reference sheet**, never from memory or from a previous scene's output.
- Any AI-assisted art generation must use the reference sheet + this
  bible as its constraints, and its output must pass the consistency
  check (`character-consistency-report.md`) before use.
- Originality is mandatory: this character is not a modification of any
  existing character. Similarity check record: [date, verdict] in the
  profile.

## 10. Change history (append-only)

| Date | Authorized by | Change | Bible version after |
|---|---|---|---|
| [date] | [creator] | Initial approval — locked | v1.0 |
| [date] | [creator] | [explicitly authorized change, e.g. "added secondary accent color"] | v1.1 |

(Only explicit, logged authorizations appear here. Unlogged modifications
are defects, not revisions.)
