---
name: research-topic
description: Runs a full research pass on a topic and produces a research report where every claim is tagged VERIFIED, UNVERIFIED, or DISPUTED with source and date. Use before scripting any video.
---

# Research Topic

Produce a rigorous research report (templates/research-report.md) that a
script can be built from without re-checking every fact. Every claim carries
a tag. Unverified material never silently becomes fact.

## Step 1 — Scope the research

From the chosen topic, list the questions the video must answer to deliver
its promise. Rank them: must-know (core promise), should-know (context),
nice-to-know (color/detail). Confirm policy sensitivity up front (health,
finance, tragedy, minors, ongoing events) and note required care.

## Step 2 — Gather

Use available tools (web search/fetch if configured). For each source record:
URL, publisher, author, publication date, and what method the source used
(primary data, secondary reporting, opinion). Prefer primary sources,
official documentation, and peer-reviewed work over aggregators and
content farms. If no research tools are configured, say so plainly and
work only from what the creator supplies — tagging accordingly.

## Step 3 — Tag every claim

- **VERIFIED** — confirmed by at least one primary or two independent
  reputable secondary sources; include source + date. Two outlets repeating
  one wire story is ONE source.
- **UNVERIFIED** — plausible but single-source, undated, anonymous, or
  recalled from model knowledge without a checkable citation. Must include
  what verification would require.
- **DISPUTED** — conflicting credible sources exist. Present both sides
  with sources and dates; the script may only present it as contested.

Rules:
- Distinguish correlation from causation explicitly. When a source claims
  causation from observational data, tag the causation claim UNVERIFIED and
  note the confounds.
- Dates matter: prefer the most recent data; note when a figure is old.
- Numbers must carry units, dates, and definitions ("X% of what, measured
  when, by whom").
- Flag policy-sensitive claims in a dedicated section: what YouTube policy
  or copyright considerations apply (medical/financial claims, news
  accuracy, fair use risk for any referenced media).

## Step 4 — Story surfaces

While researching, note: the strongest narrative arc found, surprising
facts worth a hook, visual assets that exist (archive footage, diagrams,
public-domain imagery — with license notes), and open questions that cannot
be answered (the video must be honest about these or drop them).

## Step 5 — Output

Complete templates/research-report.md:
- Executive summary (5 bullets).
- Answered questions with tagged claims and sources.
- Open/unanswerable questions.
- Correlation-vs-causation watchlist.
- Policy and copyright flags.
- Story surfaces and suggested angle.

Offer next step: `/script` — the script must only assert VERIFIED claims as
fact; UNVERIFIED claims must be hedged in narration or cut; DISPUTED claims
must be framed as contested.

Related: `/find-topics`, `/script`.
