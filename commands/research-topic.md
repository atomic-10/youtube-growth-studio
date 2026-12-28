---
description: Produce a full, evidence-tagged research report for a video topic
argument-hint: <topic>
---

# research-topic

Build a complete research report for the video topic: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user which topic (or which topic idea file from a previous `/find-topics` run) to research before proceeding.

## Goal

Produce a research report rigorous enough that a scriptwriter can write from it without re-verifying every claim. Every factual claim in the report must be tagged:

- **VERIFIED** — confirmed against a primary or highly reliable source you actually consulted (name the source and date).
- **UNVERIFIED** — plausible but not confirmed; must be re-checked before publication or removed.
- **DISPUTED** — conflicting sources exist; present both sides and the nature of the conflict.

If web access or a needed source is unavailable, say so and tag the affected claims accordingly. **Never fabricate a source, statistic, quote, or date.**

## Steps

1. Delegate the core research to the **research-agent** with: the topic, the depth required (explainer vs deep-dive), and instruction to tag every claim VERIFIED/UNVERIFIED/DISPUTED with named sources.
2. Structure the report using `templates/research-report.md`:
   - **Key facts** (tagged, with sources)
   - **Narrative hooks** — the most surprising or emotionally compelling verified findings
   - **Counterpoints & context** — what a skeptical viewer would push back on
   - **Common misconceptions** in this area, and their corrections
   - **Visual/documentary opportunities** — facts that suggest specific visuals, archive footage, charts, or demos
   - **Policy/sensitivity notes** — anything that could trigger misinformation or YPP concerns
3. Check the research actually supports a script: identify any claims load-bearing for the video's argument that are still UNVERIFIED or DISPUTED, and list them in a "must resolve before scripting" section.
4. Record search queries used and sources consulted with dates so the work is auditable and resumable.

## Guardrails

- A claim you cannot source is UNVERIFIED at best, and never silently upgraded.
- If the topic touches health, finance, or breaking news, flag it explicitly in the policy notes.

## Deliverable

`research/<topic-slug>-research.md` in the project folder — the fully tagged report with sources, hooks, counterpoints, misconceptions, visual opportunities, and a "must resolve before scripting" list. End by stating whether the topic is research-ready or blocked pending resolution of listed claims.
