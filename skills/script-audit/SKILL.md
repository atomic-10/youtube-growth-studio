---
name: script-audit
description: Runs the script-critic-agent against an existing script and returns a structured critique - hook scores, retention risks, filler list, recommended cuts, and a verdict. Use when the creator asks to review, critique, or audit a script.
---

# Script Audit

Run an independent critique of an existing script. This skill reviews; it
does not rewrite (that's `/script` Pass 5 or a follow-up edit the creator
approves).

## Input

- Path to the script file (or pasted script text). Confirm which video and,
  if available, the research report and the concept one-pager — the audit
  checks the script against its own promise.

## Step 1 — Run the critic

Submit the script to the script-critic-agent (agents/script-critic-agent)
with instructions to evaluate, not rewrite. If the critic agent is not
available in this environment, state that clearly and perform the same
structured evaluation yourself, explicitly labeled as a self-review
fallback (a fallback is weaker — say so).

## Step 2 — Required critique structure

The output must contain, in this order:

1. **Hook scores.** Score the actual opening (first 30 seconds) on:
   promise clarity, curiosity created, honesty vs. what the script
   delivers, and speed to value. Each with one-line justification.
2. **Retention risk by timestamp.** A list of specific timestamps where a
   skeptical viewer would drop, with the cause (slow start, no open loop,
   repetitive beat, unearned tangent, overlong setup, buried payoff).
3. **Filler list.** Exact lines/paragraphs that add no information,
   emotion, or momentum — quoted, not paraphrased.
4. **Recommended cuts and compressions.** Each tied to a timestamp and an
   estimated time saved, plus what (if anything) should replace the cut
   beat. Never recommend lengthening to hit a duration target.
5. **Fact and promise check.** Claims asserted as fact that aren't tagged
   VERIFIED in the research report; promises the script makes but doesn't
   keep; anything that reads as fabricated, overhyped, or policy-risky
   (medical/financial claims, copyright-exposed media references).
6. **Verdict.** One of: READY (proceed to storyboard), REVISE (list of
   required fixes), or RESTRUCTURE (structural problems — name them).
   Verdicts must be honest: a mediocre script gets REVISE, not READY.

## Step 3 — Present and offer next steps

Deliver the structured critique verbatim to the creator. Offer:
- `/script` Pass 5 workflow to apply the fixes with per-change rationale,
  or a targeted revision if the creator only wants specific cuts applied.
- If verdict is READY: proceed to `/storyboard`.

Related: `/script`, `/storyboard`.
