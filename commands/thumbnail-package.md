---
description: Produce titles, thumbnail concepts, and the full metadata package for a video
argument-hint: <project folder or script>
---

# thumbnail-package

Create the packaging package for: **$ARGUMENTS** (a project folder or script path)

If `$ARGUMENTS` is empty, ask the user for the project folder or script to package before proceeding.

## Goal

Give the creator everything needed to publish: title options, thumbnail concepts, description, tags, chapters, end-screen/shorts notes — all grounded in the actual script content. No fabricated performance claims (never promise an expected CTR).

## Steps

1. Read the script (and storyboard for visual content). Extract: the core promise, the strongest hooks, key moments suitable for thumbnails, and the natural chapter breaks.
2. Delegate to the **packaging-agent** to produce, using `templates/metadata-package.md`:

   **Titles — at least 5**, covering different angles:
   - Curiosity gap, direct benefit, bold claim (only if the script actually supports it), question, and listicle/number styles. Each with a one-line rationale. No clickbait the script can't pay off — flag any title that over-promises relative to content.

   **Thumbnail concepts — at least 3**, each specified as a production brief:
   - Composition (subject, focal point, layout), text overlay (max ~4 words), color/emotion strategy, and why it pairs with the specific title it's designed for. Note which script/storyboard moment supplies the imagery. If approved character art exists in `characters/`, reference it; do not invent new character depictions.

   **Description**: first 1–2 lines optimized (visible before "show more"), then full summary, chapters from actual script timestamps (marked as estimates until final render timing exists), links/credits section, and standard channel footer if the user has one.

   **Tags/keywords**: derived from script vocabulary and topic — present as suggestions, not measured search data.

   **Extras**: pinned comment suggestion, end-screen plan, short-form cutdown suggestions with timestamps.

3. Cross-check titles and description for claim integrity against the research tags — no title or description line asserts an UNVERIFIED claim as fact.
4. Save the package and update `production-checklist.md`.

## Guardrails

- Titles must be payable by the script — over-promises get flagged, not presented as options.
- No invented performance metrics ("this will get 10% CTR" is forbidden).
- Character depictions must follow approved design bibles.

## Deliverable

`packaging/metadata-package.md` — ≥5 titles with rationales, ≥3 thumbnail production briefs, full description with chapter placeholders, tags, and extras. End by noting the package is ready for `/publish-check` once a final render exists.
