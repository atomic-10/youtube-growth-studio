# Final QC Report — [PROJECT_ID]

- **Video:** [working title]
- **File checked:** [filename] — checksum (SHA-256): [hash]
- **Date:** YYYY-MM-DD
- **Reviewer:** (assistant + creator for the human passes)

> **Principle: a successful render is not production-ready.** Render exit
> code 0 proves the encoder finished — nothing about content, sync, mix,
> or honesty. This report is the gate that decides production-readiness.

---

## 1. Technical

| Check | Result | Detail |
|---|---|---|
| Full decode test (`ffmpeg -v error -i FILE -f null -`) | PASS / WARNING / FAIL | [output or "empty, exit 0"] |
| Stream properties vs spec (resolution, fps, codec, pix_fmt) | PASS / WARNING / FAIL | [ffprobe values] |
| Duration vs timeline plan | PASS / WARNING / FAIL | [measured] |
| Loudness (integrated, true peak) | PASS / WARNING / FAIL | [measured values; target −14 LUFS / −1 dBTP] |
| Black-frame detection | PASS / WARNING / FAIL | |
| Frozen-frame detection | PASS / WARNING / FAIL | |
| A/V sync spot-checks (≥3 points incl. mid/end) | PASS / WARNING / FAIL | |
| File integrity (size/bitrate sane; faststart) | PASS / WARNING / FAIL | |

## 2. Visual (human pass)

| Check | Result | Detail |
|---|---|---|
| Contact sheet review (sheets attached) | PASS / WARNING / FAIL | [which sheets; what was looked for] |
| Character consistency vs reference sheets | PASS / WARNING / FAIL | [consistency report paths; blocking deviations list] |
| On-screen text (spelling/contrast/safe margins) | PASS / WARNING / FAIL | |
| Grade/graphics uniformity across scenes | PASS / WARNING / FAIL | |
| Aspect/resolution artifacts | PASS / WARNING / FAIL | |
| Transition/concat integrity | PASS / WARNING / FAIL | |

## 3. Audio (layer verification)

| Check | Result | Detail |
|---|---|---|
| Per-track solo check vs cue sheet | PASS / WARNING / FAIL | [6 tracks verified] |
| Narration/dialogue intelligibility | PASS / WARNING / FAIL | [phone + headphones listen] |
| Ducking behavior under narration | PASS / WARNING / FAIL | |
| SFX/Foley sync to picture | PASS / WARNING / FAIL | |
| Noise/clipping (true peak) | PASS / WARNING / FAIL | |
| Silence audit (no unintended dead air) | PASS / WARNING / FAIL | |
| Music licensing: all cues registry OK | PASS / WARNING / FAIL | [any BLOCKED/NEEDS_REVIEW cue in mix = FAIL] |

## 4. Editorial

| Check | Result | Detail |
|---|---|---|
| Fact-check spot audit (~5 core VERIFIED claims re-checked vs sources) | PASS / WARNING / FAIL | [claims list + outcome] |
| Claim-tag integrity (VERIFIED as fact; UNVERIFIED hedged; DISPUTED contested) | PASS / WARNING / FAIL | |
| Sensitivity review (policy flags honored) | PASS / WARNING / FAIL | |
| Attribution final pass (all attribution_required assets credited) | PASS / WARNING / FAIL | |
| Originality: no uncleared third-party material | PASS / WARNING / FAIL | |
| AI/synthetic disclosure handled | PASS / WARNING / FAIL | [applies only if synthetic/realistic-altered content present] |
| Metadata honesty (title/description match content) | PASS / WARNING / FAIL | |

---

## Warnings requiring creator decision

| # | Check | WARNING | Recommendation | Creator decision (accept/fix, date) |
|---|---|---|---|---|
| W1 | ... | ... | ... | ... |

An unresolved WARNING never silently becomes PASS.

## Blocking issues (FAILs)

| # | Check | FAIL | Fix required | Fixed & re-verified? (file + date) |
|---|---|---|---|---|
| B1 | ... | ... | ... | |

## Re-check log (after any fix/re-render)

| Date | What changed | Rows re-verified | Result |
|---|---|---|---|
| | | | |

---

## Overall verdict

**VERDICT: PASS / PASS WITH ACCEPTED WARNINGS / FAIL**

- [ ] All FAILs fixed and re-verified
- [ ] All WARNINGs decided by the creator (recorded above)
- [ ] Human visual and audio passes actually performed and dated

**Signature:** QC run by [assistant] on [date]; creator acknowledgment
(visual/editorial acceptance): [who, when]

> **Next step:** packaging only. Publishing remains a manual,
> human-performed step — this report authorizes no upload.
