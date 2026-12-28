---
name: video-analytics
description: Optional analytics review of published videos - requires explicit creator authorization plus API credentials in environment variables, and interprets results with correlation-not-causation discipline. Use only when the creator asks to review performance data of published videos.
---

# Video Analytics

Optional review of real performance data for published videos. This skill
is gated on authorization and credentials, and its conclusions respect
correlation ≠ causation.

## Step 1 — Authorization gate

- Confirm the creator explicitly asked for analytics review in this
  conversation. Explicit request = authorization to READ analytics for
  their own channel. Never browse someone else's analytics.
- Credentials must come from environment variables (e.g. a YouTube Data
  API / Analytics API key or OAuth token the creator has configured).
  Never hardcode credentials, never write them to files, never echo them
  into logs or output.
- If credentials are unavailable: stop and state EXACTLY what's missing
  (e.g. "no YT_ANALYTICS_ACCESS_TOKEN found in environment; the creator
  needs to configure OAuth credentials for the YouTube Analytics API"),
  then stop. Do not estimate, do not proceed with made-up numbers, do not
  scrape. Mark the analysis as unavailable.

## Step 2 — Scope and pull

- Ask which videos/date range to review, and which questions matter
  (discovery? retention? audience?).
- Pull only the metrics needed for those questions. Record the exact
  queries and time windows used.
- Respect API quotas; batch sensibly.

## Step 3 — Interpret with discipline

- **Correlation ≠ causation, always.** "Views rose after we changed
  thumbnails" is correlation; the algorithm, timing, external events, and
  seasonality are confounds. Frame findings as "associated with", not
  "caused by", unless the creator ran a controlled comparison.
- Small-sample honesty: early data (first hours/days) is noisy; say so
  and avoid conclusions.
- Compare against the creator's own baseline where possible; external
  benchmarks are unavailable unless provided.
- Retention dips: identify timestamps, but the cause is a hypothesis to
  test, not a fact.
- Never recommend changing approved creative based on speculation alone.
  A recommendation to alter an approved video/thumbnail requires either
  (a) the creator's own decision after seeing the data, or (b) replicated
  evidence across multiple videos. Present options with uncertainty
  labeled; the creator decides.

## Step 4 — Output

- Metrics summary table with the query windows used.
- Findings, each labeled: OBSERVATION (what the data shows) vs
  HYPOTHESIS (why it might be so) vs TEST (how to check the hypothesis
  with a future video or controlled change).
- Recommendations limited to what the data supports, with the creator as
  the decision-maker on any creative change.
- Restate: nothing here changes an approved video without the creator's
  explicit decision.

Related: `/publish-check`, `/thumbnail-package`.
