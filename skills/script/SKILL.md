---
name: script
description: Runs the 5-pass script workflow - concept, competing hooks, full timed script, critic review, and rewrite with per-change rationale. Use when the creator asks for a video script.
---

# Script

Write a script through five mandatory passes. Every pass produces an
artifact; do not skip or merge passes. Use templates/script-template.md as
the document structure.

## Pass 1 — Concept one-pager

One page containing: working title, the promise to the viewer (one
sentence), audience, the narrative arc in 3–5 beats, the takeaways, and the
research report reference (from `/research-topic`). Constraint check: does
the promise fit a realistic runtime for the content, without padding? State
the target duration and WHY that duration serves the content. Never
lengthen a script for arbitrary duration targets — if the content supports
8 minutes, do not write 15.

## Pass 2 — Hooks (minimum 3, competing)

Write at least 3 genuinely distinct hooks (not variations of one idea).
For each, state: the technique (question, stakes, cold open, contradiction,
in-media-res), the promise it makes, and its risk. Then evaluate them
against each other with explicit reasoning: which best serves the actual
viewer of THIS video, which sets up the narrative without overpromising,
which one a skeptic would skip past. Pick a winner and justify the choice
in writing. Honesty rule: if the best hook makes a promise the script
can't keep, fix the script or fix the hook — never ship an overpromise.

## Pass 3 — Full script

Write the complete script using templates/script-template.md:

- Timestamps at every section break (estimated pacing, subject to edit).
- For each section: narration/dialogue text, visual direction (what's on
  screen and why), and the section's purpose.
- Every scene has a purpose: setup, payoff, evidence, emotion, transition,
  or retention device. Scenes without purpose are cut at Pass 4/5.
- Only VERIFIED claims asserted as fact; UNVERIFIED hedged in the
  narration itself; DISPUTED presented as contested.
- B-roll and third-party media references must note source/license intent.

## Pass 4 — Critic review

Submit the full script to the script-critic-agent (agents/script-critic-agent).
Require from the critic: hook scores, retention risk by timestamp, filler
list, recommended cuts, and a verdict. Do not write the script AND critique
it yourself in one breath — the critic pass must run as a separate review.
If the critic agent is not available in this environment, state that clearly
and perform a structured self-critique using the same criteria, explicitly
labeled as a self-review fallback.

## Pass 5 — Rewrite with rationale

Apply the critique and produce the final script. For every change, record
the rationale in a change log: REMOVED (and why), REWRITTEN (from → to,
why), ADDED (and why). Changes that would overpromise, fabricate, or pad
duration are rejected even if the critic suggested them — note the
rejection and reason.

## Output

- Final script (templates/script-template.md structure).
- Chosen hook with the Pass 2 evaluation record.
- Change log from Pass 5.
- Suggest `/script-audit` for an independent second opinion, or
  `/storyboard` to proceed to production.

Related: `/script-audit`, `/storyboard`, `/research-topic`.
