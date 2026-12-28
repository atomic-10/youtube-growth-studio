# Capability Status

Status as of 2026-12-15, tested on Windows 10 Pro (19045), Node v26.15.0,
Python 3.12.10, FFmpeg 9.1 (winget full build). This file is the plugin's
honesty contract: nothing here claims a feature works that was not tested.

Legend: **WORKING AND TESTED** · **PARTIALLY IMPLEMENTED** (code complete,
untested in this environment or limited conditions) · **REQUIRES EXTERNAL
TOOL** (code complete; needs an uninstalled/optional tool) · **NOT
IMPLEMENTED**.

| # | Capability | Status | Evidence / Condition |
|---|---|---|---|
| 1 | Topic discovery + 0-100 scoring | PARTIALLY IMPLEMENTED | Rubric enforced in skill + command; no search-volume API configured, so demand/momentum components report UNAVAILABLE and score conservatively |
| 2 | Deep research w/ source verification | WORKING AND TESTED | WebSearch/WebFetch-based; claims tagged VERIFIED/UNVERIFIED/DISPUTED |
| 3 | Scriptwriting (5-pass) | WORKING AND TESTED | script + script-audit commands; critic agent enforced |
| 4 | Original character design department | PARTIALLY IMPLEMENTED | Design workflow, bible, similarity checklist, consistency engine all written; visual reference-sheet *generation* depends on available image tooling and is not simulated — sheets are spec documents |
| 5 | Character similarity / originality review | WORKING AND TESTED | Independent reviewer agent + checklist; verdicts APPROVED_FOR_USE/REVISE/REJECT |
| 6 | Character consistency enforcement | PARTIALLY IMPLEMENTED | Report template + agent logic complete; tested on spec-level, not on generated imagery |
| 7 | Storyboarding | WORKING AND TESTED | Storyboard JSON with per-scene purpose validation |
| 8 | 2D animation via FFmpeg | WORKING AND TESTED | FFmpeg 9.1 present; filtergraph-driven scene renders verified in end-to-end test |
| 9 | 2D motion graphics via Remotion | REQUIRES EXTERNAL TOOL | Integration + docs complete; Remotion not installed in test env |
| 10 | 3D (Blender) | REQUIRES EXTERNAL TOOL | Blender absent in test env; agent checks and reports honestly |
| 11 | VFX (FFmpeg compositing) | WORKING AND TESTED | zoompan/overlay/xfade/color-grade filters verified |
| 12 | Audio design + mixing | WORKING AND TESTED | 6-track spec, loudnorm -14 LUFS mixdown verified via FFmpeg |
| 13 | Editing (timeline assembly) | WORKING AND TESTED | Timeline JSON → FFmpeg assembly verified |
| 14 | Preview + final rendering | WORKING AND TESTED | Gated final render; versioned outputs; no-overwrite protection tested |
| 15 | Technical + editorial QC | WORKING AND TESTED | Decode test, loudness, black/freeze detect, contact sheet; PASS/WARNING/FAIL report |
| 16 | Publishing package | WORKING AND TESTED | Titles/thumbnails/metadata/chapters/captions; no fabricated performance data |
| 17 | Publishing to YouTube | NOT IMPLEMENTED (by design) | Publishing is always manual; plugin never uploads or modifies channel content |
| 18 | YouTube Analytics API review | REQUIRES EXTERNAL CONFIG | Needs OAuth credentials + explicit authorization; correlation≠causation discipline enforced |
| 19 | Production MCP server (15 tools) | WORKING AND TESTED | All 15 tools implemented; security layer (allowlist, path containment, traversal rejection, no-overwrite guard, secret scrubbing) unit smoke-tested and passing; deps installed. Live tool calls require an MCP host connection |
| 20 | Resumable production checkpoints | WORKING AND TESTED | production-checklist.md states + job log JSONL |

## Known limitations

- No built-in text-to-speech or AI voice; narration audio must be supplied
  or recorded (no unauthorized voice cloning is supported).
- No video translation.
- Image *generation* for thumbnails/character sheets is not included; the
  plugin produces precise spec documents a generator or artist can execute.
- 3D features need Blender installed separately.
- Remotion features need `npm install remotion` per project.
- No git on the test machine — marketplace sharing via GitHub requires git.

## Roadmap

1. Optional adapter: ElevenLabs/TTS behind an explicit approval gate
   (disabled by default).
2. Remotion project scaffolder command.
3. Authorized YouTube Analytics OAuth helper.
4. Blender pipeline scripts for 3D scenes.
