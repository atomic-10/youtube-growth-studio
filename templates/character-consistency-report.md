# Character Consistency Report — [PROJECT_ID]

- **Character:** [CHAR-01 / name]
- **Bible version checked:** v[1.0] (locked, [approved date])
- **Reference sheet:** [path] (palette hexes + proportions from this sheet are the expected values)
- **Video:** [working title]
- **Date:** YYYY-MM-DD
- **Reviewer:** (human review required — automation flags candidates, a person confirms)

> A character drawn/animated from memory or from a previous scene's output
> will drift. This report compares every scene in which the character
> appears against the LOCKED reference sheet, element by element.

---

## Per-scene deviation table

Check elements: silhouette/proportions, palette (per-element hex),
signature accessory (presence/placement/color), costume details, expression
fidelity to the expression set, any forbidden variation (bible §8 DON'T).

| Scene ID | Element | Expected (reference sheet) | Found (in render) | Severity | Fix |
|---|---|---|---|---|---|
| SCENE_03 | palette / primary | #3A6EA5 (torso) | #578BC7 — off by grading drift? | MAJOR | Re-apply scene 03 grade, re-render, re-check |
| SCENE_03 | signature accessory | present, left hip | missing | **BLOCKING** | Re-render scene 03 with accessory layer restored |
| SCENE_07 | proportions | 5.5 heads | 5.2 heads — minor | MINOR | Accept with note (within tolerance) or re-render |
| SCENE_07 | expression (angry) | per expression set | brows sharper than spec | MINOR | Note; no fix if under notice threshold |
| ... | | | | | |

Severity definitions:
- **BLOCKING** — wrong/missing signature accessory, wrong canonical
  palette, off-proportion, or forbidden variation. Must be fixed before
  final render.
- **MAJOR** — clearly visible to a viewer comparing two scenes (drift
  another scene makes noticeable). Fix before final render.
- **MINOR** — noticeable only in direct side-by-side. Creator decides:
  fix, or accept with note recorded here.

---

## Scene coverage

| Scene ID | Character on screen? | Frames/timestamps checked | Result |
|---|---|---|---|
| SCENE_01 | no | — | n/a |
| SCENE_03 | yes | full scene | deviations above |
| SCENE_07 | yes | 0:42–1:15 | deviations above |

(If a scene file is missing or the character never rendered, the report
cannot be complete for that scene — see verdict option 3.)

---

## Verdict

- [ ] **CONSISTENT** — no BLOCKING/MAJOR deviations; MINORs accepted or
      none. Character is production-ready.
- [ ] **DEVIATIONS_FOUND** — at least one BLOCKING or MAJOR item. Fix per
      the table, re-render affected scenes, **re-run this report** for the
      changed scenes. The QC report's visual row must reference this report.
- [ ] **BLOCKING_MISSING_REFERENCE** — a referenced scene/asset does not
      exist, the reference sheet was missing/changed after this check, or
      the character's status was not APPROVED (locked) when scenes
      rendered. No consistency claim is possible until the reference is
      restored and the check is redone from scratch.

## Follow-up record

| Date | Scenes re-checked | New verdict | Notes |
|---|---|---|---|
| | | | |

> **Rule:** this report only validates against an APPROVED (locked)
> design. If the bible was changed since (check its change history), the
> version checked must match the version the scenes were rendered from —
> a mismatch is itself BLOCKING_MISSING_REFERENCE.
