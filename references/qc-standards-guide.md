# QC Standards Guide — Full Quality-Control Methodology

QC decides whether a rendered video is production-ready. Its founding
principle: **a successful render is not production-ready.** Render exit
code 0 means the encoder finished — nothing about the content, sync, mix,
or honesty of what was rendered. QC is a separate, explicit gate with its
own report (`templates/final-qc-report.md`).

## The four QC areas

1. **Technical** — is the file itself sound?
2. **Visual** — does the picture look right throughout?
3. **Audio** — do all layers do what the mix plan says?
4. **Editorial** — is the content true, safe, and original?

Verdicts per check: **PASS / WARNING / FAIL**. FAIL blocks final
packaging. WARNING requires a creator decision (accept or fix) recorded in
the report.

---

## 1. Technical QC

| Check | Method | PASS | WARNING | FAIL |
|---|---|---|---|---|
| Full decode test | `ffmpeg -v error -i FILE -f null -` (empty output, exit 0) | Clean | — | Any error output |
| Stream properties | `ffprobe -show_entries stream=...` matches spec: resolution, fps, codec (h264/h265), pixel format yuv420p | Matches | Minor deviation from plan (e.g. fps 29.97 vs 30) with creator OK | Wrong resolution/pix_fmt; unplayable codec |
| Duration | Matches timeline within ~1s | ✓ | Drift 1–3s | Wrong by more, or truncated |
| Loudness | Two-pass loudnorm measurement | −14 LUFS ±1, ≤ −1 dBTP | Within ±2 LUFS | Outside, or clipping |
| Black frames | `blackdetect` | None unintended | Brief intended blacks match storyboard | Long unintended black spans |
| Frozen frames | `freezedetect` | None unintended | Intended holds match storyboard | Unintended freezes |
| Sync | Spot-check A/V sync at 3+ points incl. mid/end | Aligned | Drift ≤ ~100ms | Audible/visible offset |
| File integrity | Size sane vs duration/bitrate; faststart flag for web playback | ✓ | — | Corrupt header, missing moov |

Technical QC is fully scripted — run it all, record every row. A file that
fails decode is never shipped regardless of how it looked in preview.

## 2. Visual QC (human pass)

Generate contact sheets (`ffmpeg-techniques.md` §6) and review — plus
scrub key scenes at speed.

| Check | Method | PASS | WARNING | FAIL |
|---|---|---|---|---|
| Contact sheet review | Human reviews sampled frames | No anomalies | Isolated minor issue, logged | Systematic problem (wrong asset, missing scene) |
| Character consistency | Per-scene check vs reference sheet (`character-consistency-report.md`) | CONSISTENT | Minor deviation, fixed or accepted with record | BLOCKING deviation (palette/accessory/proportions) |
| Text on screen | Spelling, contrast, safe margins, readable at 360p | ✓ | Minor: low contrast in one frame | Misspelled/unreadable/edge-cut text |
| Graphics/grading uniformity | Grade and overlays consistent across scenes | ✓ | Slight shot-to-shot variance | Jarring inconsistency |
| Aspect/resolution artifacts | No stretch, no letterbox surprises, no upscaling mush | ✓ | — | Distorted or soft-throughout |
| Transition integrity | xfade/concat points clean | ✓ | Visible seam, cosmetic | Dropped/duplicated frames at joins |

The contact sheet review is **human work** — the tool supplies the sheets,
a person supplies the judgment. Never record visual PASS without an actual
human review.

## 3. Audio QC (layer verification)

Per `audio-design-guide.md` §Layer verification:

| Check | Method | PASS | WARNING | FAIL |
|---|---|---|---|---|
| Track-by-track solo check | Solo each of the 6 tracks vs cue sheet | All cues correct position/level | One minor timing offset, fixed | Cue wrong/missing/duplicated |
| Narration/dialogue intelligibility | Listen on phone speaker + headphones | Clear throughout | Rare strain | Unintelligible sections |
| Ducking behavior | Listen under narration | Music sits correctly, breathes | Occasional over/under-duck | Music fights narration |
| Sync to picture (SFX/Foley) | Check against storyboard timestamps | ✓ | Minor offsets ≤1 frame | Desynced effects |
| Noise/clipping | Listen + true-peak measure | Clean | Light noise floor in ambience | Clipping, dropouts, plosives |
| Silence audit | No unintended long gaps; intended silences match script | ✓ | — | Dead air mid-video |
| Music licensing | Every music cue registry status OK | ✓ | — | Any BLOCKED/NEEDS_REVIEW cue in the mix |

## 4. Editorial QC

| Check | Method | PASS | WARNING | FAIL |
|---|---|---|---|---|
| Fact-check spot audit | Pick ~5 core VERIFIED claims from the research report; re-check each against its cited source | All hold | One claim needs a hedge added | A core claim does not hold or lost its source |
| Claim-tag integrity | Script asserts only VERIFIED as fact; UNVERIFIED hedged; DISPUTED framed as contested | ✓ | One untagged borderline statement | Unverified claim stated as fact |
| Sensitivity review | Health/finance/tragedy/minors topics: framing, disclaimers, non-prescriptive language per policy flags | ✓ | Borderline framing — creator decision | Policy-violating framing |
| Attribution final pass | Every attribution_required asset credited per checklist (`asset-licensing-guide.md`) | Complete | One missing credit, added before package | Licensed asset shipped uncredited |
| Originality check | Content is original; third-party material all licensed or NEEDS_REVIEW-resolved | ✓ | — | Uncleared third-party material |
| AI disclosure | If synthetic/AI-generated realistic content present, disclosure recommendation made per YouTube policy | Handled | — | Realistic synthetic content with no disclosure plan |
| Deliverable honesty | Metadata (title/description/claims) matches actual content | ✓ | Minor overpromise in title | Bait title/description |

## Verdict logic

- **Any FAIL in any area → overall FAIL.** Fix and re-run the affected
  checks (and any checks their fix could touch — a re-render invalidates
  the technical rows).
- **WARNINGs → listed with a recommendation;** the creator's accept/fix
  decision is recorded in the report. An unresolved WARNING never silently
  becomes PASS.
- **Overall verdict** is written into `final-qc-report.md` with the date,
  the file checked (filename + checksum), and the reviewer.

## Re-render discipline

If anything is fixed after QC, the changed output is re-verified at
minimum on: full decode test, loudness, and the specific failed checks —
plus a fresh contact sheet if picture changed. The QC report records the
re-check, not just the original pass. Approved renders are never
overwritten silently; new versions are new files with their own QC rows.

## Minimum QC before preview vs before final

- **Preview render:** decode test + sync spot-check + visual sanity. The
  preview's purpose is creator approval of content, not release.
- **Final render:** every table above, fully executed, human visual and
  editorial passes included. No shortcuts at this gate — this is the last
  automated check before a human decides to publish.
