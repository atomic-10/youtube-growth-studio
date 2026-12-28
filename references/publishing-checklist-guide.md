# Publishing Checklist Guide — Pre-Upload Requirements

**Publishing is always manual.** This plugin never uploads, publishes, or
modifies channel content — `/publish-check` produces a completed checklist
and a packaged upload folder; the creator performs the upload and clicks
the buttons. The checklist below is what must be complete before the
creator does.

## 1. QC gate (hard precondition)

- Final QC report (`templates/final-qc-report.md`) verdict is PASS, or
  PASS with creator-accepted WARNINGs recorded.
- No unresolved FAILs, no asset still NEEDS_REVIEW.
- The file checked is the exact file being uploaded (verify checksum if
  anything was re-rendered after QC).

## 2. Metadata completeness

| Item | Standard |
|---|---|
| Title | Honest, specific, matches the delivered promise; no bait. Title candidates were reviewed at packaging (`/thumbnail-package`). |
| Description | First 1–2 lines carry the promise (visible before "show more"); then context, sources/credits, links. |
| Chapters | See §3. |
| Tags | Optional, low weight; only genuinely relevant terms. |
| Category, language | Set correctly. |
| Playlist | Assigned if relevant. |
| Hashtags | See §5 — few and relevant. |

## 3. Chapters format

Timestamps in the description, first at **00:00**, each ≥10 seconds apart,
in ascending order:

```
00:00 Intro
01:24 The failed standard
04:10 Why the names multiply
07:32 What finally replaced it
09:15 What it means for your cables
```

Rules:
- Titles must describe what's actually in that span (checked against the
  final edit, not the script — edits move things).
- Minimum 3 chapters for YouTube to show them.
- Timestamps match the uploaded file, not the pre-QC cut.

## 4. Captions

- Upload the sidecar SRT/VTT (subtitles kept separate at render — see
  `ffmpeg-techniques.md` §4).
- Review auto-captions if relying on them: proper nouns, numbers, and
  technical terms are where they fail. Fixing these is cheap and shows.
- If burned-in subtitles exist (stylistic choice), still provide sidecar
  captions for accessibility and translation.

## 5. Hashtags

- 0–3 relevant hashtags; more than 15 and YouTube ignores all of them.
- Hashtags in the title: at most one, only if it genuinely helps discovery.
- Never hijack unrelated trending hashtags — it reads as spam and hurts.

## 6. End screens and cards

- **End screen:** last 20 seconds, points to one video or subscribe —
  planned at edit time so the final scene leaves visual room (check the
  final render for elements the end screen would cover).
- **Cards:** at referenced moments (e.g. "the earlier video on X" → card
  at that timestamp). Verify timestamps post-edit.
- Neither replaces delivering the video's own promise first.

## 7. AI and synthetic content disclosure

YouTube requires disclosure of realistic content generated or
substantially altered by AI (realistic faces/voices/events that could
mislead). The checklist:

- [ ] Does the video contain realistic AI-generated or AI-altered visuals
      or voices? (Animations, obviously-stylized graphics, and standard
      editing effects generally do not count.)
- [ ] If yes: the uploader must check YouTube's disclosure option — the
      checklist flags this prominently for the creator.
- [ ] Synthetic narration is flagged for disclosure review regardless
      (see `audio-design-guide.md`).
- [ ] The plugin **recommends** disclosure whenever any doubt exists; the
      creator decides, and the recommendation is recorded.

## 8. Attribution final pass

- Every `attribution_required` asset from the registry appears in the
  description credits (or on-screen where required), in the format the
  license demands (TASL for CC — see `asset-licensing-guide.md`).
- The pasted text is compared against `attribution_text` in the registry —
  not assumed to match.
- License receipts for subscription-library music noted for future claim
  disputes.

## 9. Thumbnail

- Honest, readable at small size, no deliberate clickbait mismatch with
  title, no misleading imagery. Text on thumbnail checked for spelling
  (visual QC row).
- Filename/version tracked — upload the exact reviewed asset.

## 10. Upload-time checks (creator performs)

- [ ] Visibility set as intended (the default "public" is a decision, not
      a default — consider private → scheduled for a deliberate release).
- [ ] Premieres/schedule set deliberately if used.
- [ ] Age restriction / monetization settings reviewed.
- [ ] Disclosure checkbox (AI content) set per §7.
- [ ] After upload: watch the first minute on the watch page as a viewer
      (chapters, cards, end screen, captions display correctly).
- [ ] Description links work; pinned comment posted if part of the plan.

## 11. Package contents (`/thumbnail-package` output)

The upload folder the creator receives:

```
package/
  final_video.mp4        (the QC-passed file, checksum recorded)
  thumbnail.png
  description.txt        (incl. chapters + credits)
  tags.txt
  captions.srt
  qc-report.md           (final verdict attached)
  upload-notes.md        (settings checklist, disclosure flag, schedule)
```

## Final rule

Everything above produces a folder and a checklist. **The decision to
publish, the upload, and the publish button are the creator's, performed
by the creator, every time.** If any stage of the pipeline ever offers to
"just upload it," that is a violation of this plugin's core safety model.
