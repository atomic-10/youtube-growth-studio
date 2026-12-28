# The Mandatory Production Sequence

The orchestrator enforces this order. Each stage ends in a checkpoint
(production-checklist.md). Stages marked **GATE** require explicit creator
approval to pass — the plugin never proceeds past a gate on its own.

| # | Stage | Agent | Gate |
|---|---|---|---|
| 1 | Channel analysis | channel-strategy-agent | |
| 2 | Topic research | research-agent | |
| 3 | Topic selection (scored 0–100) | orchestrator | |
| 4 | Creative strategy | orchestrator | GATE (concept approved) |
| 5 | Fact verification | research-agent | |
| 6 | Scriptwriting (5 passes) | scriptwriting-agent | |
| 7 | Script review | script-critic-agent | GATE (script approved) |
| 8 | Character concept | character-design-agent | |
| 9 | Character design approval | character-review-agent | GATE (designs locked) |
| 10 | Character bible | character-design-agent | |
| 11 | Storyboard | storyboard-agent | |
| 12 | Asset gathering + registry | quality-rights-agent | GATE (rights clear) |
| 13 | Animation | animation-agent | |
| 14 | VFX | vfx-agent | |
| 15 | Audio | audio-agent | |
| 16 | Editing | video-editing-agent | |
| 17 | Thumbnail + title | packaging-agent | |
| 18 | QA | quality-rights-agent | GATE (QC PASS) |
| 19 | Final render | animation-agent / MCP server | GATE (explicit approval) |
| 20 | Publishing package | packaging-agent | |
| 21 | Creator approval | — | GATE (human decision) |
| 22 | Publishing | **MANUAL — creator only** | The plugin never uploads |
| 23 | Analytics review | analytics-agent | Optional, authorized |

## Rules that apply throughout

- Approved character references must exist before final scene production;
  the consistency agent blocks stage 13+ if they are missing.
- No stage overwrites approved work; new versions are new files.
- Expensive renders and paid APIs require approval before starting.
- Any stage can be resumed from its checkpoint after an interruption.
- Unavailable data (no API, no metrics) is labeled UNAVAILABLE — never
  estimated or invented.
