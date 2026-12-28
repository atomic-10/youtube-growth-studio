---
description: Write a script through a 5-pass workflow (draft, structure, voice, tighten, polish)
argument-hint: <topic or brief path>
---

# script

Write a production-ready script for: **$ARGUMENTS** (a topic string, or a path to a brief/research file)

If `$ARGUMENTS` is empty, ask the user for the topic, or the path to an existing research report (`research/<topic-slug>-research.md`) or brief.

## Goal

Produce a script that survives the `/script-audit` critique. Work in five deliberate passes — do not try to produce a final draft in one shot.

## Steps

### Pass 0 — Inputs
1. If a research report or brief path was given, read it. If research exists but has UNVERIFIED claims listed as "must resolve before scripting", surface them to the user first — do not write a script resting on unverified load-bearing claims without flagging it.
2. If no research exists, recommend running `/research-topic` first, or proceed only with the user's explicit go-ahead (and tag all factual claims in the script accordingly).
3. Confirm with the user: target runtime, audience, tone, and CTA. Use defaults only if the user confirms.

### Pass 1 — Draft (scriptwriting-agent)
Delegate to the **scriptwriting-agent** to produce a full rough draft following `templates/script-format.md`: hook, promise, body sections with retention beats, and CTA. Write fast, don't polish.

### Pass 2 — Structure
Reorder for narrative logic: strongest material early, open loops between sections, one idea per section, transitions that pay off the previous section's loop. Cut anything that doesn't serve the promise made in the hook.

### Pass 3 — Voice
Match the channel's spoken voice: contractions, direct address, read-aloud rhythm. Mark any line that sounds wrong when spoken. Preserve factual tags (VERIFIED/UNVERIFIED) on claims from the research.

### Pass 4 — Tighten
Cut 10–20%: filler, redundancy, throat-clearing openings. Every sentence must earn its runtime. Estimate runtime from word count and flag if it misses the target.

### Pass 5 — Polish
Final line-edit. Add production annotations: [B-ROLL], [VFX], [PAUSE], [EMPHASIS]. Note where visuals are needed per section.

## Guardrails

- Never present an UNVERIFIED claim as fact in the script — tag it inline so the audit and QC catch it.
- If the script depends on approved characters, check `characters/` for the locked design bible before writing character dialogue/action; do not contradict locked designs.

## Deliverable

`script/script-v1.md` in the project folder — the finished 5-pass script with production annotations and inline claim tags, plus a short header noting runtime estimate, tone, and any unresolved research flags. Recommend running `/script-audit` next.
