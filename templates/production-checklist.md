# Production Checklist — [PROJECT_ID]

- **Video:** [working title]
- **Last updated:** [date]

**Resumability rule:** every stage below records its state and its last
verified checkpoint. **Any stage can resume from its last checkpoint** —
a new session reads this checklist first, skips stages marked DONE, and
picks up at the first IN_PROGRESS / BLOCKED / AWAITING_APPROVAL stage.
Verified artifacts are never redone; approved artifacts are never
overwritten without authorization. Expensive steps (final render) require
explicit creator approval.

---

## 1. Research

- [x] STATE: DONE
- Artifacts: `research/research-report.md`
- Approval: (research doesn't need sign-off, but note sensitivity flags accepted by creator)
  - Who/when: creator, [date]
- Notes: All claims tagged; 2 UNVERIFIED claims hedged in handoff notes.

State values: NOT_STARTED | IN_PROGRESS | DONE | BLOCKED | AWAITING_APPROVAL

---

## 2. Script

- STATE: DONE
- Artifacts: `script/script-v3.md` (≥3 hook table complete; claim discipline verified)
- Approval record:
  - Who: creator
  - When: [date]
  - What was approved: "full script v3, hook C selected"
- Notes: Duration target raised from 12:00 to 14:30 to serve content — never the reverse.

---

## 3. Characters

- STATE: DONE
- Artifacts: `characters/CHAR-01/profile.yaml`, `characters/CHAR-01/bible.md`,
  `characters/CHAR-01/reference-sheet.json`, similarity check record
- Approval record:
  - Who: creator
  - When: [date]
  - What was approved: "CHAR-01 design LOCKED"
- Notes: Similarity check verdict: PASS (date, comparison set). DRAFT/PENDING
  characters never enter scenes.

---

## 4. Storyboard

- STATE: DONE
- Artifacts: `storyboard/storyboard.json` (scene-by-scene, all characters APPROVED refs)
- Approval record:
  - Who: creator / When: [date] / What: "storyboard r2, all scenes"
- Notes: r2 revised SCENE_05 camera per creator feedback.

---

## 5. Assets

- STATE: DONE
- Artifacts: `assets/asset-registry.json`
- Approval record: n/a (registry is a tracking artifact)
- Notes: **ALL asset_needs status OK.** 0 NEEDS_REVIEW, 0 BLOCKED.
  Any NEEDS_REVIEW/BLOCKED entry here = stage BLOCKED until resolved by
  creator's manual review.

---

## 6. Animation / scene rendering

- STATE: IN_PROGRESS
- Artifacts: `out/scenes/SCENE_01.mp4 ... SCENE_08.mp4`
- Checkpoint: last verified = SCENE_08 (decode test passed [date])
- Approval record: n/a per-scene; render tool notes below
- Notes: Remotion installed and verified (npx remotion versions).
  Scenes 01–08 rendered per scene; each passed `ffmpeg -v error -i FILE -f null -`.
  If a render tool is uninstalled, its scenes are UNAVAILABLE, not skipped silently.

---

## 7. VFX / compositing

- STATE: NOT_STARTED
- Artifacts: (filter graphs per references/ffmpeg-techniques.md: xfade joins,
  zoompan shots, overlays, grade pass)
- Approval record: —
- Notes: Grade is applied UNIFORMLY; per-scene grade variance = QC failure.

---

## 8. Audio design & mix

- STATE: NOT_STARTED
- Artifacts: `audio/cue-sheet.json`, final mix `audio/final_mix.wav`
- Approval record: creator approves the mix at preview stage, [date]
- Notes: 6-track system (narration, dialogue, music, ambience, SFX, foley).
  All music cues licensed + attributed. No unauthorized voice cloning.
  Loudness: -14 LUFS integrated / -1 dBTP, verified by re-measurement.

---

## 9. Edit / assembly

- STATE: NOT_STARTED
- Artifacts: `timeline/timeline.json`, assembled `out/master_assembly_v1.mp4`
- Approval record: —
- Notes: Assembly from storyboard + timeline; all scene files QC-decoded first.

---

## 10. Preview render

- STATE: NOT_STARTED
- Artifacts: `out/preview/preview_540p.mp4`
- Approval record: **CREATOR APPROVAL REQUIRED** — who/when/what:
- Notes: Preview is 540p for approval only; its artifacts (softness, banding)
  are expected. Creator reviews content/timing/audio before final render.

---

## 11. QC (quality control)

- STATE: NOT_STARTED
- Artifacts: `qc/final-qc-report.md`
- Approval record: QC is a gate, not a sign-off — verdict PASS required
- Notes: Full technical + visual (human contact-sheet review) + audio +
  editorial per references/qc-standards-guide.md. **A successful render is
  not production-ready** — this stage exists to say so explicitly.

---

## 12. Final render

- STATE: NOT_STARTED
- Artifacts: `out/FINAL_master_v1.mp4` (+ checksum recorded)
- Approval record: **EXPLICIT CREATOR APPROVAL REQUIRED before this step**
  (expensive operation) — who/when/what:
- Notes: Render settings per timeline `render_settings.final`. Re-render
  invalidates QC — re-run affected QC rows after any change.

---

## 13. Package

- STATE: NOT_STARTED
- Artifacts: `package/` (final video + checksum, thumbnail, description
  with chapters/credits, tags, captions.srt, qc-report, upload-notes)
- Approval record: creator reviews the package, [date]
- Notes: Attribution final pass completed; AI disclosure recommendation
  recorded; publish checklist complete.

---

## 14. Publish-ready

- STATE: NOT_STARTED
- Artifacts: package verified complete + upload checklist in `upload-notes.md`
- Approval record: **THE PUBLISH DECISION BELONGS TO THE CREATOR.**
  The plugin never uploads, publishes, or modifies channel content.
- Notes: This stage ends at "ready for manual upload." A human performs
  the upload.

---

## Resume protocol (for any new session)

1. Read this file top-to-bottom; identify the first stage not DONE.
2. Verify that stage's checkpoint artifacts still exist and are current
   (timestamps/checksums); if a dependency stage's artifacts changed,
   re-verify this stage from its checkpoint.
3. Continue from that stage. DONE stages and their approved artifacts are
   never redone or overwritten without new explicit authorization.
