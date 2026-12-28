---
name: channel-audit
description: Analyzes the creator's channel (or a channel description they provide) to produce a channel profile, identify niche, audience, and gaps. Use when the creator asks for a channel audit, positioning review, or "analyze my channel".
---

# Channel Audit

Produce a qualitative channel profile and gap analysis. This is a strategic
review, not a metrics scrape — you have no access to real channel analytics
unless the creator provides them.

## Step 0 — Get the inputs (never invent channel data)

If the creator has NOT provided channel data, ask for it before proceeding.
Acceptable inputs:

- A link/handle plus a description of the channel (topic, video list with
  titles, upload cadence, what's working/not working in the creator's own
  words).
- Pasted description of recent videos (titles, view counts IF the creator
  supplies them).
- An exported analytics file the creator chose to share.

Never fabricate: subscriber counts, view counts, CTR, watch time, retention
curves, or competitor stats. If a number was not provided by the creator, it
does not exist in this analysis. Mark unavailable data as UNAVAILABLE.

## Step 1 — Build the channel profile

Write the profile to `templates/channel-profile.yaml` (in the plugin's
templates directory) as the working document, populated for this channel.
Capture:

- Channel identity: name, niche, stated mission, tone.
- Content inventory: recent video themes and formats (from what the creator
  provided).
- Audience hypothesis: who this content serves, inferred from content —
  label it explicitly as a hypothesis, not a measurement.
- Cadence and format patterns observed.
- Constraints: time budget, tools, skills, team size (ask if unknown).

## Step 2 — Niche and audience analysis

- Define the niche narrowly: what specific viewer problem or interest does
  this channel serve? If the niche is "everything for everyone", say so
  bluntly — that is a finding, not a failure.
- Audience segments: primary (core), secondary (adjacent), aspirational
  (who they want to reach).
- Value proposition: why would a viewer pick this channel over alternatives?

## Step 3 — Qualitative competitor analysis ONLY

- Ask the creator to name 3–5 channels they consider peers or aspirations.
- Analyze those channels qualitatively from the creator's descriptions and
  general knowledge of publicly known formats: content angles, format
  patterns, packaging styles.
- Do NOT estimate competitor view counts, subscriber counts, or growth
  rates. If a competitor fact is not provided or verifiably public
  knowledge, mark it UNAVAILABLE.

## Step 4 — Gap and opportunity identification

List concrete gaps, each tied to a reason:

1. Content gaps — topics/angles the niche demands that the channel ignores.
2. Format gaps — underused formats that fit the channel's strengths.
3. Packaging gaps — title/thumbnail patterns that under-serve the content.
4. Positioning gaps — unclear promise or mixed niche signals.

Challenge weak positioning honestly. If the channel's premise conflicts
with its content, say it in plain language.

## Step 5 — Output

- Save the completed profile.
- Summarize: niche in one sentence, audience hypothesis, top 3 gaps, and
  3 recommended next actions (e.g. `/find-topics` seeded with the profile).

Related: `/find-topics` uses this profile as input.
