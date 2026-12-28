---
description: Authorization-gated analytics review of a published video's performance
argument-hint: <video id or none>
---

# video-analytics

Review performance analytics for: **$ARGUMENTS** (a YouTube video ID, or nothing)

## Goal

Analyze a published video's real performance data and translate it into concrete production lessons. This command touches the creator's private channel data and is **optional and authorization-gated** — it does nothing without credentials the user has explicitly set up, and it never guesses at numbers.

## If no video ID was given

Ask the user for the video ID or URL. Alternatively, if there is no ID, offer to review the channel-level picture via `/channel-audit` instead.

## Authorization gate — check before anything else

1. Look for configured YouTube API credentials (API key / OAuth client as documented in the plugin's setup, e.g. environment variables or `servers/production-mcp` configuration).
2. **If credentials are missing or invalid, stop immediately** and tell the user exactly what is missing, e.g.:
   - "No `YOUTUBE_API_KEY` (or OAuth client) is configured. To enable analytics: <the actual setup step from the plugin docs>. Until then, I cannot retrieve any performance data."
3. Do not ask the user to paste in private stats as a workaround unless they offer; if they do, treat those numbers as user-provided data (cite them as such), never as API-verified.

## Analysis steps (only if authorized)

1. Fetch the video's analytics via the **analytics-agent**: views, watch time, average view duration, audience retention curve, traffic sources, CTR where available, demographics where available.
2. Fetch qualitative signals: top comments (themes, confusion points, praised moments).
3. Compare retention against the script's structure: map the retention curve to storyboard sections — where did attention drop, and what was on screen there? Where did it hold or spike?
4. Produce insights, each tied to data actually retrieved:
   - Hook effectiveness (first 30s retention)
   - Sections that lost viewers, with candidate causes from the storyboard
   - Title/thumbnail signal (CTR) if available — else `UNAVAILABLE`
   - Traffic-source mix and what it implies for packaging and targeting
5. Convert insights into actionable changes for the next video: concrete, script/storyboard-level suggestions, not platitudes.

## Guardrails

- Never estimate, extrapolate, or invent a metric. If a metric isn't returned, write `UNAVAILABLE`.
- No credential, no analysis — report and stop.

## Deliverable

`analytics/<video-id>-review.md` — retrieved metrics (with retrieval date), retention-vs-storyboard mapping, qualitative themes from comments, and a numbered list of concrete takeaways for the next production. If unauthorized: the exact missing-credential report and setup path instead.
