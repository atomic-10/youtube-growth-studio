# Analytics Interpretation Guide — Reading Analytics Honestly

Analytics review (`/video-analytics`) runs **only on data the creator
provides or explicitly authorizes the plugin to read**. The plugin never
fabricates metrics. This guide is how that data is interpreted without
fooling anyone.

## Which metrics mean what

| Metric | What it actually tells you | What it does NOT tell you |
|---|---|---|
| **CTR (impressions click-through)** | Did the title/thumbnail earn the click when shown? | Whether it earned the *right* click — a bait title raises CTR and destroys everything after. |
| **Average view duration / retention curve** | Where attention actually went, second by second. The single most diagnostic metric. | Why they left — cause requires reading the content at that timestamp. |
| **Impressions** | How often YouTube showed the thumbnail. | Quality or relevance — high impressions with low CTR is a packaging problem, not a reach problem. |
| **Traffic sources** | How viewers arrived (browse, search, suggested). | Whether they'll return. |
| **Watch pages vs unique viewers** | Reach breadth vs depth. | — |
| **Returning vs new viewers** | Whether the channel builds an audience or just rents one. | Which video caused a return. |
| **Engagement (likes, comments)** | Active sentiment from a small, skewed subset. | Overall opinion — commenters are not representative of viewers. |
| **Subscriber change per video** | Conversion of viewers to audience. | Causality — attribution to a single video is mostly noise at small scale. |

## Correlation is not causation — the standard traps

- **"Views went up when I changed X"** — upload timing, algorithm drift,
  a news event, and seasonal patterns all confound. One video before/after
  X is an anecdote, not a result.
- **"Videos under 8 minutes retain better"** — shorter videos retain
  better *as a percentage* partly because there's less video to leave.
  Percentage retention across different lengths is not comparable raw.
- **"The thumbnail with a face performed better"** — that thumbnail may
  also have been on the better video. Confounded comparison.
- **Post-hoc pattern hunting:** with 20 videos and 15 metrics, some pairs
  will correlate by chance. If a pattern wasn't predicted before looking,
  treat it as a hypothesis to test on future videos, not a finding.

**Required phrasing:** any analytics-based claim in the plugin's output
states its confounds ("CTR improved on the last two videos after changing
thumbnails — could be the change, could be variance; treat as tentative
until 5+ videos").

## Sample-size caveats

- **Small channels / early videos:** the first hours/days of data are
  dominated by noise and initial-audience effects. No creative decisions
  in the first 48 hours based on CTR alone.
- **Retention cliffs need traffic to be meaningful:** a cliff at 2:00 seen
  on 300 views is a lead; on 30,000 views it's a finding.
- **Per-video variance is huge:** a single video's performance is a sample
  of one. Patterns exist across 5–10 comparable videos, not within one.
- When sample size is too small to conclude anything, the honest output
  is: "insufficient data — here is what to watch for on the next few
  uploads."

## When data justifies creative change vs not

**Data justifies a change when:**
- A retention cliff repeats at the *same structural position* (post-hook,
  mid-explanation) across multiple videos — a systemic pacing issue.
- CTR is consistently low *with healthy impressions* — a packaging
  problem, testable on the next video.
- A specific scene type (e.g. long recaps) shows repeated cliffs at its
  timestamps.

**Data does NOT justify a change when:**
- It's one video's result, however dramatic.
- The "fix" contradicts an explicit creator decision (tone, format,
  values) — analytics advise within the creator's goals, never replace
  them.
- The metric is a vanity proxy (likes, subs) rather than one tied to the
  claimed problem.
- The proposed change is a guess about a cause the data can't show
  (e.g. changing topic style because one video underperformed — topic
  performance has too many confounders at small scale).

## Never altering approved creative on speculation

- Approved scripts, locked characters, and passed renders change only by
  the creator's explicit decision. Analytics findings go to the creator as
  input for the *next* video or a proposed change — they are never a
  license to retrofit an approved video.
- Re-editing an already-published video based on analytics is a creator
  decision, made with the trade-off stated (re-uploads reset momentum;
  minor metadata changes don't).
- A/B experiments (thumbnails, titles) are run deliberately by the
  creator, one variable at a time, with a stated hypothesis — not as
  accidental churn.

## The honest analytics review procedure

1. Confirm the data source and its date range; state both in the output.
2. Report the numbers as given — no rounding that flatters, no metric the
   data doesn't contain.
3. For each observed pattern: state the alternative explanations
   (confounds) and the sample size.
4. Classify each observation: **finding** (repeated, sample sufficient),
   **lead** (plausible, needs more data), or **anecdote** (single
   occurrence).
5. Recommend actions only from findings; frame leads as watch-items;
   retire anecdotes explicitly.
6. Tie every recommendation to the creator's stated goals — an
   optimization that moves the channel away from its mission is a loss,
   not a gain.
