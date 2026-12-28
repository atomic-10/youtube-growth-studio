---
name: publish-check
description: Runs the pre-publish gate - QC PASS, clean asset registry, attribution present, AI disclosure decided, upload checklist complete - and reminds that publishing is always done manually by the creator. Use as the final gate before the creator uploads.
---

# Publish Check

Run the complete pre-publish gate. This skill verifies readiness; it never
performs or assists with any publishing action.

## The gate — run every check, in order

### 1. QC verdict is PASS
- Pull the latest final-qc-report (templates/final-qc-report.md) for the
  final render file.
- Overall must be PASS. WARNINGs are only acceptable if the creator has
  explicitly acknowledged each one in the conversation (record the
  acknowledgment). Any FAIL → gate stops.

### 2. Asset registry clean
- Every asset in the production plan's asset list is accounted for:
  present on disk, license recorded, no MISSING or unknown-license items.
- Any asset still flagged "needs-attribution" must be resolved in check 3
  or the gate stops.

### 3. Attribution present
- Cross-check the cue sheet + asset list against the description credits
  block from `/thumbnail-package`.
- Every third-party asset that requires attribution has its exact
  attribution text present and correctly placed. CC-BY-style licenses
  verified by name + creator + link.
- Any missing attribution → gate stops with the exact gaps listed.

### 4. AI disclosure decided
- Confirm whether altered/synthetic content (AI voice, AI-generated
  realistic visuals) is present in this video.
- The creator must have made an explicit decision on YouTube's
  altered-content disclosure (not "we'll see"). Record the decision. If
  undecided → ask now; gate cannot pass undecided.

### 5. Upload checklist complete
- Every item in the upload checklist from `/thumbnail-package` is checked:
  title chosen, description final (with credits), chapters use actual
  rendered timestamps, captions file ready, thumbnail file exists at
  spec, tags set, end screens/cards planned, visibility + made-for-kids
  decided.
- Any unchecked item → listed; the creator may waive specific items
  explicitly, but the waiver is recorded.

## Output

Emit a gate report:
- Each check: PASS / BLOCKED with specifics.
- Any waivers granted by the creator, recorded verbatim.
- Final line, always:

**"Publishing itself is done manually by you, the creator — this plugin
never uploads or modifies channel content. Nothing has been published."**

Do not proceed to any publishing action, do not offer to "just upload it",
and do not provide automation intended to post to the channel.

Related: `/video-qc`, `/thumbnail-package`, `/video-analytics`.
