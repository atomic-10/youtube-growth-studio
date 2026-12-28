---
description: Plan how to rig and animate a character using only actually-installed tooling
argument-hint: <character name>
---

# character-rig-plan

Plan the rigging/animation approach for: **$ARGUMENTS**

If `$ARGUMENTS` is empty, ask which character. List characters in `characters/` to choose from; no design bible → route to `/character-bible` first.

## Goal

Decide, before production, exactly how this character will be rigged and animated — based on **tools actually installed on this machine, verified not assumed**. A rig plan that assumes Blender exists when it doesn't will burn hours mid-production.

## Steps

1. **Tooling audit — actually run the checks and record the results:**
   - FFmpeg: `ffmpeg -version` — present? which version? `zoompan`, `overlay`, `xfade`, `alphamerge` support?
   - Remotion: `npx remotion --version` — installed and runnable? (check node/npm too)
   - Blender: `blender --version` or on PATH? — present?
   - Any other animation tooling the plugin's scripts mention — check each, don't assume.
   Record every result in the plan as VERIFIED-PRESENT or VERIFIED-ABSENT.
2. Read the character's design bible and expressions spec (if any): proportions, style (flat 2D vs. shaded), range of motion needed from upcoming storyboards.
3. Delegate the rig plan to the **animation-agent** with the verified tool list. Match rig complexity to verified capability, simplest first:
   - **Layered 2D via FFmpeg** (if only FFmpeg verified): character built as layered PNGs; motion via `overlay` position/expression keyframes, `zoompan`, cut-on-change acting. Document its real limits (no smooth deformation, limited lip sync — mouth-swap approach).
   - **Remotion puppet** (if Remotion verified): component-based character with props driven by code — rotation/position/scale animation, mouth-swap or bone-free puppet approach. Document what its `puppet`-style capabilities actually support in the installed version.
   - **Blender rig** (only if Blender verified): 2D/2.5D rig with actual deformations — for characters and scenes that genuinely need it.
   - If no suitable tool is verified for a needed capability, state it and propose: (a) the achievable simpler style, or (b) what the user must install — clearly labeled as a user action, not something the plugin can do silently.
4. Specify the rig deliverables: asset layering spec (layer names, pivot points, resolution), expression-swap set mapping to `expressions.md`, and a smoke-test plan (one short test animation proving the rig works end-to-end before production scenes).
5. Save the plan and update `production-checklist.md` (rig phase + any tooling blockers).

## Guardrails

- Every capability claim in the plan traces to a VERIFIED-PRESENT check run in step 1.
- Never claim an uninstalled tool will be used; absent-tool workarounds are explicit, labeled options for the user.

## Deliverable

`characters/<name>/rig-plan.md` — verified tooling audit results, chosen method with rationale, rig asset spec, documented limits, smoke-test plan, and any tooling-install recommendations for the user. End by offering the smoke test via `/animate`.
