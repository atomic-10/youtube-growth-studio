---
name: find-topics
description: Generates and scores YouTube topic opportunities (0-100) with a transparent rubric, honest data-availability notes, and blunt challenges to weak ideas. Use when the creator asks for video ideas or topic research.
---

# Find Topics

Generate topic opportunities for the channel and score each 0–100 with the
exact rubric below. Honesty rules override everything: never fabricate search
volume, trend data, CTR, or predicted views.

## Input

- Channel profile from `/channel-audit` (templates/channel-profile.yaml) if
  it exists. If not, ask 2–3 questions about niche and audience first, or
  proceed with what the user stated.
- Optional: a theme, keyword, or recent event the creator wants ideas around.

## Step 1 — Generate candidates

Produce 8–12 distinct topics. For each, capture: working title, one-line
promise, target audience segment, and why it fits the channel now. Aim for
variety: evergreen, timely, format experiments. Originality is mandatory —
reject ideas that are pure copies of an existing video; a topic may share a
subject with other videos but must add a distinct angle.

## Step 2 — Score each topic (0–100, exact rubric)

| Component | Weight |
|---|---|
| Audience demand | 20 |
| Trend momentum | 15 |
| Channel fit | 15 |
| Differentiation | 15 |
| Title/thumbnail potential | 10 |
| Storytelling/retention potential | 10 |
| Competition | 10 |
| Research reliability / policy safety | 5 |

Show per-component scores with a one-line justification each, then the
weighted total.

**Data-availability rule.** If no API is configured or no real research was
performed for a component, mark that component **UNAVAILABLE**, score it
conservatively (a middle-low value of half the weight, i.e. never assume the
best), and add an explicit note: e.g. "Audience demand: UNAVAILABLE — no
search data configured; scored 10/20 conservatively." A total that includes
UNAVAILABLE components must be labeled "provisional score".

**Competition scoring note.** Lower competition scores higher. Competition
is usually UNAVAILABLE without research — same conservative treatment.

**Policy safety.** Anything touching health, finance, tragedy, minors, or
controversy must be flagged; score 0–2 on the 5-point component and note
what would be required (e.g. strong sourcing, careful framing).

## Step 3 — Challenge weak ideas honestly

For every topic scoring below 60, or with a fatal flaw, write an explicit
challenge: what's weak, what would have to change, or whether to drop it.
Do not soften. A list where every idea "looks great" is a failed output.
Prune the list to a recommended shortlist of 3–5 with a one-line rationale
each.

## Step 4 — Output

Present: full scored table (with UNAVAILABLE markers), challenges, shortlist.
Offer to run `/research-topic` on a shortlisted topic — note that a provisional
score should be re-scored after research fills in UNAVAILABLE components.

Related: `/research-topic`, `/channel-audit`.
