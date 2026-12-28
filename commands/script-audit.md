---
description: Run a critical script review for hook, structure, pacing, and claim integrity
argument-hint: <script path>
---

# script-audit

Critically review the script at: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask the user for the script path (typically `script/script-v1.md` in the project folder), or offer to locate the most recent script if they give a project folder.

## Goal

An adversarial review, not a compliment pass. The script-critic-agent's job is to find what would make a viewer click away, distrust the video, or skip to the next one. A script that passes without at least one significant revision request was probably not reviewed hard enough.

## Steps

1. Read the script fully, including any research-report claim tags it carries.
2. Delegate the review to the **script-critic-agent** with instructions to assess:
   - **Hook (first 15 seconds)**: Does it earn the click and set a concrete promise? Would a cold viewer stay?
   - **Structure & pacing**: Open loops, section order, dead spots, where retention would realistically dip. Flag every section that exists for the creator's benefit rather than the viewer's.
   - **Clarity**: Could a viewer new to the topic follow every step? Flag jargon, unexplained references, skipped logic.
   - **Claim integrity**: Any claim tagged UNVERIFIED or DISPUTED presented as settled fact? Any factual assertion lacking a tag at all? List every instance with its line.
   - **Voice**: Read-aloud rhythm, filler, lines that would sound wrong spoken.
   - **CTA**: Is it earned, single, and specific?
   - **Runtime**: Word count vs. target; sections to cut or expand.
3. Require the critic to output findings as: **CRITICAL** (blocks production), **MAJOR** (should fix), **MINOR** (nice to fix), each with the offending line/section and a concrete suggested fix.
4. Present the findings to the user, then ask whether to apply the fixes now (loop back through the relevant `/script` passes) or leave the script as-is with the audit on record.

## Guardrails

- The critic must cite specific lines, not give generic advice.
- Do not silently rewrite the script during the audit — the audit reports; revision is a separate, user-approved step.

## Deliverable

`script/script-v1-audit.md` in the project folder — the full findings report with severity levels, cited lines, and concrete fixes, ending with an explicit verdict: READY FOR STORYBOARD / REVISE FIRST, and the list of CRITICAL items (if any) that must be resolved before `/storyboard`.
