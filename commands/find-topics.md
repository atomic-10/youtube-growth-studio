---
description: Generate and score topic opportunities for a niche using the weighted topic rubric
argument-hint: <niche or channel context>
---

# find-topics

Find and score video topic opportunities for the given niche or channel context: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user for their niche, channel URL, or a short description of their channel before proceeding.

## Goal

Produce a ranked shortlist of topic opportunities, each scored with a transparent, evidence-honest rubric. This is a brainstorming-and-scoring task — never fabricate search volume, CTR, view counts, or predictions. If a data point is unavailable (no API access, no web verification), write `UNAVAILABLE` and justify the score on what you do know.

## Steps

1. Parse the niche/channel context. If a channel URL or channel name is given, delegate to the **channel-strategy-agent** to build a quick channel profile (existing content pillars, audience, gaps) — using only verifiable public info, never invented stats.
2. Generate 8–12 candidate topics. For each, cover a mix of: evergreen explainers, trend-reactive pieces (only if a trend is actually verifiable), and series-able formats.
3. Score each topic against the weighted rubric (total 100):
   - **Audience demand — 20**: what evidence exists of demand? Mark search volume UNAVAILABLE unless you actually have it.
   - **Trend momentum — 15**: is there verifiable, current momentum? Do not assume a trend exists.
   - **Channel fit — 15**: does it match the channel's established pillars and production capability?
   - **Differentiation — 15**: what angle differs from the obvious take? If none, say so.
   - **Title/thumbnail potential — 10**: can it carry a concrete, non-clickbait title/thumbnail concept?
   - **Storytelling/retention — 10**: is there a narrative arc or open loop that holds attention?
   - **Competition — 10**: what does the competitive landscape look like? If you cannot verify competitors, mark UNAVAILABLE and score conservatively.
   - **Research reliability/policy — 5**: can the topic be researched to a VERIFIED standard, and is it clear of policy minefields?
4. For every component, write a one-to-two-line justification. A score without justification is invalid — redo it.
5. **Challenge weak ideas**: explicitly call out any topic that scores well only on components backed by UNAVAILABLE data, and any idea whose differentiation claim is thin. Recommend cutting or reworking them.
6. Present the results as a ranked table, then a per-topic breakdown. Use `templates/topic-scorecard.md` for the scoring format.

## Delegation

- Channel context: **channel-strategy-agent**
- Spot-verification of any claimable fact: **research-agent**

## Guardrails

- Never present invented numbers as data. UNAVAILABLE is an acceptable and expected score basis.
- Challenge at least the two weakest ideas explicitly before finalizing the ranking.

## Deliverable

A ranked topic shortlist (table + per-topic scored breakdown with justifications, weak ideas flagged), saved as `topics/<date>-topic-ideas.md` in the channel/project folder, ending with a recommended top pick and why.
