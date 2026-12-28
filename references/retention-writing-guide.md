# Retention Writing Guide — Keeping Viewers Past the Hook

The hook wins the first 30 seconds. This guide covers everything after:
open loops, pattern interrupts, payoff scheduling, cut discipline, and the
section purpose tests that decide whether a scene survives the edit.

**Core principle: duration serves content, never the reverse.** The video
is exactly as long as its content justifies. Padding a script to hit a
target length trades retention for runtime and always loses.

## Open loops

An open loop is a question raised but deliberately not yet answered. The
viewer stays because their brain wants closure.

**How to use them well:**
- Open the primary loop in the hook ("...and the reason involves a mistake
  nobody caught for twenty years") and close it in the final act.
- Open secondary loops at act boundaries. Each act should end by either
  closing its loop while opening the next, or deepening the current one.
- A loop must be *specific*. "There's more to this story" is not a loop;
  "the patent filing from 1998 changes the whole explanation" is.
- Every loop opened must be closed. Unresolved loops feel like broken
  promises — the audience remembers, even if they can't articulate it.

**Loop hygiene checklist:**
- List every loop the script opens, with the timestamp where it closes. If
  a loop has no closure, add one or cut the loop.
- Limit concurrent open loops to 2–3. Beyond that, viewers lose track and
  the tension blurs.

## Pattern interrupts

Attention decays on any unchanging stimulus, roughly on a 30–60 second
cycle for spoken video. A pattern interrupt is a deliberate change in
stimulus that resets attention without changing subject.

**Effective interrupts:**
- **Visual change:** new shot, graphic, zoom, cutaway, on-screen text.
- **Audio change:** music shift, silence, a sound effect marking a beat.
- **Structure change:** move from explanation to example, from narration
  to dialogue, from wide claim to concrete micro-story.
- **Tone shift:** a moment of humor or self-awareness after dense
  material.
- **Direct address:** a one-line acknowledgment of the viewer ("this next
  part is the part that made me re-check my sources").

**Anti-patterns:**
- Random interruptions unrelated to content — these read as desperate and
  break trust.
- The same interrupt repeated until it becomes the pattern (the joke told
  the same way five times).
- Interrupting *during* a payoff. Interrupts create attention for
  payoffs; they never interrupt them.

**Placement rule:** audit the script every ~45 seconds and ask "what
changed?" If the answer is nothing for two consecutive checkpoints, insert
an interrupt or cut the stretch.

## Payoff scheduling

Payoffs are the moments of reward: answers, reveals, conclusions, the
demonstration working.

**Scheduling rules:**
1. **First payoff within 60–90 seconds** of the hook's promise. Early
   proof of delivery.
2. **A payoff every 2–4 minutes.** Map them on the script timeline; gaps
   longer than that predict mid-video drop-off.
3. **Escalate payoff size.** Small proofs early, the largest payoff in the
   final act. The biggest reveal should never be in the first third.
4. **Pay attention at payoffs.** Slow down, hold the shot, let the moment
   land. Rushing a payoff wastes the retention that earned it.
5. **The final payoff must be the promised one.** The hook is a contract;
   the last act is where it is honored.

## Cut discipline — "cut unnecessary sections"

Every section must earn its place. The test is not "is this good?" but
"does the video lose anything without it?"

**The deletion test.** For each scene, ask: if I cut this entirely, what
does the viewer lose? Acceptable answers: a needed fact, a loop closure, an
emotional beat, required context. If the answer is "nothing, it was nice"
— cut it. Nice is not necessary.

**Cut these on sight:**
- Restating a point already made (even with new words).
- Tangents that interest the writer more than the viewer.
- Setup with no payoff, and payoffs with no setup.
- Transitions that just announce what the viewer will see anyway ("now
  let's talk about...").
- Repetition of the thumbnail/title promise beyond the first mention.
- Any section existing to hit a duration target.

**Compress, don't delete, when:** the content is needed but slow. Halve
the words, keep the fact. Dense scripts beat long ones at the same
information content.

## Section purpose tests

Every scene in the script carries a PURPOSE tag
(`templates/script-template.md`). A scene passes if it satisfies at least
one, and the tag is honest:

| Tag | Test it must pass |
|---|---|
| HOOK | Creates commitment to keep watching in the first 30s. |
| SETUP | Provides context a viewer genuinely needs to understand what follows — nothing more. |
| LOOP_OPEN | Raises a specific question the script later closes. |
| LOOP_CLOSE | Answers a loop opened earlier; the answer is worth the wait. |
| PAYOFF | Delivers a reward (answer, reveal, demonstration) that lands. |
| EVIDENCE | Supports a claim with verified sourcing, a demo, or an example. |
| STORY | Advances the narrative arc with new information or stakes. |
| TENSION | Raises stakes or complicates the question before the next payoff. |
| RECAP | Only valid at long-form act boundaries, ≤2 sentences, and adds orientation. |
| CTA | One clear action; earns its place by being short and well-timed (not in the first third). |

**Audit procedure:** after drafting, list all scenes with their tags.
- Any scene failing its test → cut or rewrite.
- Any stretch of 3+ consecutive SETUP/EVIDENCE scenes with no PAYOFF,
  TENSION, or STORY between them → restructure; the middle is flatlining.
- A CTA scene longer than ~15 seconds of read time → trim.
- More than one RECAP → cut the extras.

## Diagnosing retention problems (honestly)

If the creator shares real retention data (never estimated):
- **Early cliff (first 30s):** hook problem. Revisit `hook-craft-guide.md`.
- **Slow linear decay from the start:** content may be fine but pacing is
  even and uneventful — check payoff scheduling and interrupts.
- **Sudden drop at a specific timestamp:** find the scene at that
  timestamp; it almost certainly broke a promise, stalled, or confused.
  Inspect that scene's PURPOSE and the loop state at that point.
- **Gradual mid-video sag:** too many consecutive setup/evidence scenes;
  restructure payoffs.

Never alter an approved script or edit on the basis of speculation about
retention — changes require real data and the creator's approval. See
`analytics-interpretation-guide.md`.
