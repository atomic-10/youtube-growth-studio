# Asset Licensing Guide — Copyright for Creators

Every asset in a video — footage, music, images, fonts, sound effects —
has a license story. This guide is the plugin's working reference for that
story. It is **practical guidance, not legal advice**; cases involving
real money or real risk go to a qualified professional.

## The foundational rules

1. **Online content is never assumed free to use.** "It was publicly
   accessible" means nothing about permission. Absence of a license
   statement means *unlicensed*, not *royalty-free*.
2. **Fair use is never claimed automatically.** The plugin does not decide
   that material is fair use. Material with questionable status is flagged
   NEEDS_REVIEW and routed to the creator for manual review and, where
   warranted, human legal judgment. Fair use is a fact-specific legal
   defense determined case by case — not a label an assistant slaps on a
   clip.
3. **Every asset gets a registry entry** (`templates/asset-registry.json`)
   with license name, URL, attribution requirement, and status
   (OK / NEEDS_REVIEW / BLOCKED) before it enters the timeline. No entry,
   no timeline.
4. **When status is unknown, status is NEEDS_REVIEW** — never silently OK.

## Public domain

Works free of copyright (expired term, government works in some
jurisdictions, dedicated via CC0).

- Term varies by country and date — "old" is not automatically public
  domain. Verify the work's status for your jurisdiction.
- Repositories: verify the *repository's* claim against the *work's*
  status. Aggregators make mistakes.
- Even public-domain works can sit inside copyrighted *editions*
  (restorations, translations, annotations) — the underlying work being
  free does not free every version of it.

## Creative Commons licenses

| License | You may | You must | Watch out for |
|---|---|---|---|
| **CC0** | Use freely, including commercially | Nothing | The closest thing to "no strings" — verify it's really CC0 |
| **CC BY** | Use, adapt, commercial | Credit the creator, link the license, note changes | Attribution must actually appear (description is fine for YouTube) |
| **CC BY-SA** | Use, adapt, commercial | As BY, plus: adaptations must carry the same license | Your derived video inherits ShareAlike obligations — flag if this matters |
| **CC BY-NC** | Use, adapt, **non-commercial only** | As BY | Monetized YouTube is generally considered commercial — treat NC assets as problematic for a monetized channel; flag NEEDS_REVIEW |
| **CC BY-NC-SA** | Non-commercial, share-alike | As above + SA | Same NC concern + SA |
| **CC BY-ND** | Use commercially, **no adaptations** | As BY | Crops, color grades, edits into a compilation may count as adaptations — restrictive for video use; usually flag |

Rules for any CC asset:
- Check the **specific version** (CC BY 4.0 vs 3.0 — terms differ slightly).
- Follow the **attribution format** TASL: Title, Author, Source link,
  License link.
- Licenses apply to the work **as the licensor intended** — a photo
  uploaded to a scrapbook site by someone who doesn't own it grants
  nothing. Provenance matters.

## Royalty-free vs royalty-free-with-attribution

- **Royalty-free (no attribution):** pay once (or free) and use without
  per-use payments or credit. Still read the license: seat limits,
  channel limits, prohibited uses (e.g. "no standalone music uploads") and
  whether monetized video is covered.
- **Royalty-free with attribution:** free or cheap, but credit is a
  license condition. Skipping credit is a breach, not a discourtesy.
- **Subscription libraries (Epidemic Sound, Artlist, etc.):** coverage
  depends on an active subscription at time of use and the license's
  channel terms. Record the subscription state and license ID per cue.
  Content ID claims on library music happen and are usually resolvable
  with the license receipt — keep it.

## YouTube Content ID risks

Content ID is an automated matching system, separate from copyright law:
- Matches can trigger claims (monetization redirected) or strikes.
- Claims happen even for licensed music (mismatched registry), short
  clips, and public-domain recordings of still-copyrighted *performances*.
- **Mitigations:** use licensed/original audio; keep license receipts;
  resolve claims with documentation; don't dispute without basis.
- **Never** use "no copyright" search-term music without verifying the
  actual license — the label is frequently wrong.
- Third-party footage may trigger visual Content ID even with altered
  audio.

## Attribution checklist (run at packaging time)

For every asset with `attribution_required: true` in the registry:

- [ ] Attribution text exists and follows the license's required format
      (TASL for CC: Title, Author, Source, License).
- [ ] Attribution is in the video description (and/or on-screen credits
      where the license or custom terms ask).
- [ ] License link included.
- [ ] Modifications noted if the license requires it.
- [ ] Registry `attribution_text` matches what will actually be pasted.
- [ ] Nothing was added late with attribution "to do later" — late assets
      get registered before packaging, not after upload.

## The NEEDS_REVIEW path (fair use and other gray zones)

When an asset's status is questionable — a short excerpt of copyrighted
footage you believe is transformative commentary, a screenshot with
unclear status, a song fragment:

1. Register the asset with `status: NEEDS_REVIEW` and a note describing
   the use and the uncertainty.
2. **The asset is excluded from final renders** until the review resolves
   — the timeline carries a placeholder.
3. The creator performs the manual review: what is the purpose, how much
   is used, does it substitute for the original, is there a licensed
   alternative? These are the considerations a court would weigh — the
   plugin lists them but the **human decides**, optionally with their own
   legal counsel for high-stakes cases.
4. Outcomes: creator licenses it, replaces it, cuts it, or explicitly
   accepts the risk and marks the asset OK with their decision recorded.
   The plugin records the decision; it never makes it.
5. No asset stays NEEDS_REVIEW at final render. "Render it anyway and
   decide later" is a refused operation.

## Practical sourcing habits

- Prefer original and commissioned assets; they end licensing questions.
- Screenshot/document the license page at download time (URL + date in the
  registry); sites change terms and delete pages.
- Fonts have licenses too — many free fonts forbid embedding/broadcast
  use; record the font license in the registry like any other asset.
- AI-generated assets: use services whose terms grant you the output
  rights; record the service and terms; never generate in the style of a
  living artist's protected work on request — that is a review flag.
