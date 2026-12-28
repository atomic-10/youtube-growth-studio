---
description: Build a channel profile and identify strategy gaps from verifiable public info only
argument-hint: <channel url or description>
---

# channel-audit

Audit the channel: **$ARGUMENTS** (a channel URL, handle, or a description of the channel/niche)

If `$ARGUMENTS` is empty, ask the user for the channel URL/handle, or for a description of their channel (niche, upload cadence, content style, goals) if they prefer not to share a URL.

## Goal

Produce an honest channel profile and a prioritized list of strategy gaps. Built only from information that is verifiable — public channel data you actually retrieve, or facts the user tells you directly. **Never invent subscriber counts, view counts, or growth stats.** Anything not observable or user-provided is marked `UNAVAILABLE`.

## Steps

1. If a URL/handle was given, delegate public-data collection to the **channel-strategy-agent**:
   - Channel positioning (name, about, banner messaging)
   - Visible content pillars from recent uploads (titles, topics, formats)
   - Upload cadence as observable
   - What the packaging (titles/thumbnails) communicates
   - For every numeric stat: report only what was actually retrieved; write `UNAVAILABLE` otherwise. Never estimate a number from vibes.
2. If only a description was given, work from the user's statements, clearly attributing profile facts to the user ("per your description") rather than presenting them as observed.
3. Analyze strategy gaps across:
   - **Positioning**: is the niche legible in 5 seconds? Is the promise consistent across packaging?
   - **Content portfolio**: pillar balance, series potential, missed adjacent topics
   - **Packaging**: title/thumbnail patterns observed; inconsistencies or over-promising patterns
   - **Cadence & format**: sustainability of the current pattern; format/runtime considerations
   - **Audience**: who the content is for vs. who it appears to be for; UNAVAILABLE where unknowable without data access
4. Prioritize gaps as HIGH/MEDIUM/LOW impact with a concrete first action for each. Challenge the user's assumptions where the observable evidence contradicts them — kindly but plainly.
5. Recommend next steps in the plugin's workflow (e.g., `/find-topics` targeting the highest-impact gap).

## Guardrails

- Distinguish rigorously between "observed", "user-stated", and "UNAVAILABLE".
- No growth predictions or invented benchmarks.

## Deliverable

`channel/channel-profile.md` — the profile (with data provenance noted per item), the prioritized gap list with first actions, and a recommended next command. End by offering `/find-topics` scoped to the top gap.
