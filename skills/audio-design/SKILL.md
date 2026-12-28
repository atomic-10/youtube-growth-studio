---
name: audio-design
description: Designs the 6-layer audio track plan (narration, dialogue, music, ambience, SFX, Foley) with a licensed cue sheet, -14 LUFS loudness target, and FFmpeg mixdown commands. Use when planning or mixing the video's sound. Audio quality equals visual quality.
---

# Audio Design

Plan and mix the video's full audio stack. Audio is half the video — a
visually excellent video with thin, harsh, or muddy audio fails. Target
loudness for YouTube: **-14 LUFS integrated** (true peak at or below
-1 dBTP).

## Step 1 — Build the 6-layer plan

For each layer, map cues to the storyboard/script timeline:

1. **Narration** — the voiceover spine. Creator records it (never
   synthesize without explicit consent for the voice used; no unauthorized
   voice cloning of any real person, including the creator, without
   explicit permission). Note recording guidance: quiet room, consistent
   mic distance, record room tone for noise-reduction profiling.
2. **Dialogue** — in-scene voices/quotes (if any). Same consent rules.
3. **Music** — emotional arc per section. Only licensed tracks: creator's
   licensed library, YouTube Audio Library, or public-domain. NO unlicensed
   music, NO "it's probably fine" usage of commercial tracks.
4. **Ambience** — environment beds under scenes that need space (room tone,
   outdoors, crowd). Low in the mix; cut when it fights narration.
5. **SFX** — punctual effects that sell actions/transitions on screen.
6. **Foley** — subtle performed sounds for close-up or tactile moments
   (steps, paper, clicks). Use sparingly; only where it adds realism or
   emphasis.

## Step 2 — Cue sheet with licensing per cue

Produce a cue sheet (audio/cue-sheet.md). Every cue: id, layer, timeline
in/out (timestamps), source, creator/artist, license type (owned /
royalty-free license name / public-domain / CC-BY etc.), attribution
required (yes/no + exact attribution text), and file path. A cue with no
verifiable license does not enter the mix — find a replacement. The cue
sheet feeds `/publish-check` attribution requirements.

## Step 3 — Mix plan

- Level hierarchy: narration/dialogue always on top; music ducks under
  speech (sidechaincompress or manual volume automation); ambience/SFX/
  Foley sit low.
- Frequency discipline: carve narrator space (highpass the voice at
  ~80–100 Hz; dip competing music mids if muddy).
- Process chain per voice track: highpass → de-esser if needed →
  compression (gentle) → EQ → loudness normalization.

## Step 4 — FFmpeg mixdown commands

Provide concrete commands (adjusted to the actual files):

- Ducking example:
  `ffmpeg -i narration.wav -i music.wav -filter_complex "[1:a]volume=0.2[m];[0:a][m]sidechaincompress=threshold=0.05:ratio=8[musicducked];[musicducked][0:a]amix=inputs=2:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11[out]" -map "[out]" mix.wav`
- Loudness measurement (verify, don't assume):
  `ffmpeg -i mix.wav -af loudnorm=print_format=summary -f null -`
- If loudnorm isn't sufficient, iterate: measure → adjust → re-measure.
  The reported integrated loudness must come from an actual measurement,
  not an estimate.

## Step 5 — Output

- audio/track-plan (6-layer map), audio/cue-sheet.md.
- Mixdown script/commands and the measured loudness report.
- Remind: no unauthorized voice cloning, no unlicensed music — violations
  block `/publish-check`.

Next: mixdown feeds `/edit-video`; final mix verified in `/video-qc`.

Related: `/edit-video`, `/video-qc`, `/publish-check`.
