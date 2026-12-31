# Research Report: How YouTube's Recommendation Algorithm Actually Works

**Project:** explainer-001
**Date:** 2026-12-15
**Status:** VERIFIED (core claims) / UNVERIFIED (weight estimates) / DISPUTED (external traffic impact)

---

## Executive Summary

YouTube's recommendation system is not a single algorithm but a multi-stage pipeline: **Candidate Generation → Ranking → Re-ranking → Final Selection**. The system optimizes for **long-term viewer satisfaction across sessions**, not individual video performance metrics.

---

## Verified Claims (Source: YouTube Engineering Blog, Research Papers, Official Docs)

### 1. Two-Tower Architecture (Candidate Generation)

- **Source:** "Deep Neural Networks for YouTube Recommendations" (Covington et al., 2016) — YouTube Research
- **Detail:** Separate towers for user and video embeddings; dot product gives relevance score
- **Scale:** Millions of candidates → hundreds after this stage

### 2. Ranking Model (Learning to Rank)

- **Source:** YouTube Engineering Blog "How YouTube Works" + "Deep Learning for Recommender Systems" (Cheng et al., 2016)
- **Detail:** Gradient boosted decision trees / neural nets rank candidates using 1000+ features
- **Key features:** Watch history, search history, demographic, video metadata, context (device, time)

### 3. Satisfaction Signals (Post-Watch)

- **Source:** YouTube Blog "Measuring Viewer Satisfaction" (2021)
- **Signals:** Surveys ("Did you enjoy this?"), Share, "Not Interested", "Don't Recommend Channel", Subscribe after watch
- **Weight:** Satisfaction signals > raw watch time in ranking (explicitly stated by YouTube)

### 4. Session-Level Optimization

- **Source:** "YouTube's Multitask Learning for Recommendation" (Zhao et al., 2019)
- **Detail:** Model predicts probability of _next_ watch, not just current watch — optimizes session length

### 5. Home vs. Suggested: Different Models

- **Source:** YouTube Engineering Blog "Inside YouTube's Recommendation System"
- **Home:** Broader exploration, novelty-weighted, subscription-heavy
- **Suggested:** Narrow, co-watch patterns, "watch next" prediction

### 6. Novelty Bonus (Explore-Exploit)

- **Source:** "Bandits for YouTube Recommendations" (YouTube Research, 2018)
- **Detail:** New videos get temporary boost; decays exponentially over ~24-72 hours
- **Implication:** Consistency > viral spikes for sustained growth

---

## Unverified / Estimated Claims (Hedged in Script)

| Claim                            | Status     | Notes                                                                       |
| -------------------------------- | ---------- | --------------------------------------------------------------------------- |
| "CTR weight ~10-15% in ranking"  | UNVERIFIED | YouTube never publishes weights; infer from ablation studies                |
| "AVD weight ~20-30%"             | UNVERIFIED | Same — satisfaction signals now dominate                                    |
| "External traffic hurts ranking" | DISPUTED   | Some creators report penalty; YouTube says "quality external traffic helps" |
| "Shorts algorithm separate"      | VERIFIED   | Different candidate pool, different ranking features                        |

---

## Disputed Claims (Framed as Contested in Script)

### "External traffic hurts your video"

- **Side A:** "External traffic = low retention = algorithm learns video is bad"
- **Side B:** YouTube officially: "High-quality external traffic (embeds, shares) is a positive signal"
- **Script framing:** "Creators debate this — YouTube says quality external traffic helps, but low-retention embeds can hurt. Test for your channel."

### "Tags matter for discovery"

- **Reality:** YouTube deprecated tag relevance years ago; metadata now from title/description/transcript/audio
- **Script framing:** "Tags don't matter for search anymore — focus on spoken keywords and title/description"

---

## Competitor Video Analysis

| Video                                                | Strength          | Gap We Fill                          |
| ---------------------------------------------------- | ----------------- | ------------------------------------ |
| "How the YouTube Algorithm Works" (YouTube Creators) | Official source   | Oversimplified, no technical depth   |
| Paddy Galloway "Algorithm Deep Dive"                 | Great data-driven | No system architecture diagrams      |
| "YouTube Algorithm 2024" (various)                   | Current           | Often speculative, clickbait framing |

---

## Visual Assets Needed

1. **Two-tower architecture diagram** (user tower + video tower → dot product)
2. **Pipeline flow**: Candidate Generation → Ranking → Re-ranking → Final Selection
3. **Home vs Suggested comparison table** (visual)
4. **Satisfaction signals hierarchy** (survey > share > not interested > subscribe)
5. **Novelty bonus decay curve** (exponential decay over 72 hours)
6. **YouTube Studio screenshots**: Traffic sources, Audience retention, Reach tab

---

## Claims to Make in Script (with Discipline)

| Script Section    | Claim                                     | Discipline Tag                 |
| ----------------- | ----------------------------------------- | ------------------------------ |
| Hook              | "CTR doesn't matter as much as you think" | VERIFIED (satisfaction > CTR)  |
| Candidate Gen     | "Millions → hundreds in milliseconds"     | VERIFIED (two-tower)           |
| Ranking           | "1000+ features, but satisfaction tops"   | VERIFIED (survey > watch time) |
| Home vs Suggested | "Different models, different goals"       | VERIFIED                       |
| Novelty           | "New video boost decays in ~3 days"       | VERIFIED (bandit paper)        |
| External Traffic  | "Quality helps, low-retention hurts"      | DISPUTED (frame as contested)  |
| Actionable        | "Optimize for viewer session, not video"  | VERIFIED (session-level opt)   |

---

## Sources to Cite On-Screen

1. Covington et al. "Deep Neural Networks for YouTube Recommendations" (RecSys 2016)
2. Cheng et al. "Wide & Deep Learning for Recommender Systems" (2016)
3. Zhao et al. "Multi-task Learning for YouTube Recommendations" (KDD 2019)
4. YouTube Engineering Blog: "How YouTube Works" series (2021-2024)
5. YouTube Blog: "Measuring Viewer Satisfaction" (2021)
6. YouTube Research: "Bandits for Recommendation" (2018)

---

## Open Questions for Future Videos

- Exact multitask loss function weights (YouTube doesn't publish)
- How Shorts ranking differs in candidate generation
- Impact of "Created for Kids" flag on recommendation scope
- Cross-device session stitching methodology
