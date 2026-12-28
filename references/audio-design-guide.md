# Audio Design Guide — The 6-Track System

Audio is half the perceived quality of a video. This guide defines the
plugin's 6-track audio system, the cue sheet format, YouTube loudness
standards, ducking, and the licensing rules that apply to every single
cue.

**Non-negotiables up front:**
- Every audio cue is licensed or original. "Found it on YouTube" is not a
  license (see `asset-licensing-guide.md`).
- **No unauthorized voice cloning.** AI voice generation is used only with
  the explicit consent of the person whose voice is used, and never to
  imitate a real person without their permission. Synthetic narration, if
  used, must be disclosed where YouTube's policies require it
  (`publishing-checklist-guide.md`).

## The 6 tracks

| # | Track | Purpose | Typical level role |
|---|---|---|---|
| 1 | **Narration** | The creator's voiceover — the spine of most videos. Carries the script. | Loudest sustained element; everything else yields to it. |
| 2 | **Dialogue** | Character voices, interviews, quoted speech. Distinct from narration in tone/treatment. | Equal footing with narration when present; never both speaking simultaneously. |
| 3 | **Music** | Emotional framing, pacing, energy. Supports — never competes. | Background; ducked under narration/dialogue (typically −15 to −25 dB relative). |
| 4 | **Ambience** | Environmental bed (room tone, wind, city hum, studio room). Creates place. | Lowest sustained layer; its job is noticed only in its absence. |
| 5 | **SFX** | Point effects: whooshes, clicks, UI sounds, impact accents for transitions and jokes. | Short, punctual, mixed around narration. |
| 6 | **Foley** | Physical action sounds tied to on-screen action: footsteps, cloth, object handling — especially for animated characters. | Synced to picture; sells physicality of animation. |

**Track discipline:** every sound file belongs to exactly one track. If a
sound could be "SFX or Foley," decide by whether it's a designed accent
(SFX) or a diegetic physical action (Foley) — and record the decision in
the cue sheet. Mixing decisions happen per-track, which keeps the mix
debuggable.

## Cue sheet format

The audio mix plan (`templates/timeline-template.json` carries the mix
reference) is driven by a cue sheet. One row per cue:

| Field | Example | Notes |
|---|---|---|
| cue_id | `AUD-014` | Stable id, referenced by the timeline |
| track | `music` | One of the 6 |
| source_asset | `assets/audio/heartbeat_tension_v2.wav` | Must exist in the asset registry with license |
| start / end | `00:02:10.0 / 00:03:45.0` | Timeline positions, not source-file positions |
| fade_in / fade_out | `1.0s / 2.5s` | No abrupt starts/ends on music/ambience |
| gain_db | `-18` | Relative to its track's reference level |
| ducking | `narration, 8:1, threshold -32dB` | Which track ducks it, or "—" |
| license | `CC-BY 4.0 — Artlist track #123 / composer` | Per-cue licensing record |
| attribution_needed | `yes` | Must surface to the description builder |
| notes | `loops seamlessly; alt mix v2 if too dense` | |

**Licensing requirement per cue is mandatory:** a cue without a recorded
license is BLOCKED — it does not enter the mix. The cue sheet doubles as
the audio portion of the attribution final pass.

## Loudness standards for YouTube

- **Integrated loudness: −14 LUFS.** YouTube normalizes playback to
  approximately −14 LUFS; a mix louder than that gets turned down (losing
  loudness wars' only benefit), and much quieter sounds quiet relative to
  neighbors.
- **True peak ceiling: −1.0 dBTP.** Prevents clipping introduced by codecs
  and playback processing.
- Loudness range (LRA) around 6–11 for spoken content keeps quiet passages
  audible on phone speakers without crushing dynamics.
- Measure with the two-pass `loudnorm` procedure
  (`ffmpeg-techniques.md` §3) and **verify after normalization** — a
  filter pass without a re-measure is an assumption, not a measurement.

## Ducking

Music and ambience duck under narration/dialogue so speech stays
intelligible without killing the bed entirely:

- Sidechain compression keyed from the narration track
  (`ffmpeg-techniques.md` §3): ratio 6–10:1, fast attack (~20 ms), release
  ~300–500 ms so the music "breathes" between sentences rather than
  pumping per word.
- Target: music sits 15–25 dB below narration while speech is active.
- Manual gain automation is fine for short videos; sidechain scales better
  for long ones.
- Duck on dialogue track too when present — the principle is "one voice at
  a time owns the listener's attention."

## Layer verification (QC)

Before the audio mix can pass QC (`qc-standards-guide.md`), verify each
track in isolation and in the mix:

- Solo each track: every cue starts/ends where the cue sheet says, no
  clipped sources, correct asset.
- Narration/dialogue: no plosive blasts, no dead-air gaps over ~2s
  mid-video, consistent tone between recording sessions.
- Music: no abrupt cuts, no license-blocked tracks present.
- SFX/Foley: synced to the picture events they sell (check against the
  storyboard timestamps).
- Full mix: loudness measured (−14 LUFS / −1 dBTP), ducking audibly
  correct, no channel imbalance, no unintended noise floors.

## Voice and narration rules

- Prefer the creator's own voice. If a synthetic voice is used, it must be
  (a) from a service with proper rights for this use, (b) not cloned from
  any real person without their explicit written consent, (c) disclosed
  per YouTube's altered/synthetic content policies where applicable.
- Never imitate a real person's voice for any purpose without their
  permission. "It's a joke" and "it's clearly fake" do not change the
  rule.
- Narration is written for the ear: shorter sentences, conversational
  rhythm, numbers rounded when precision is not the point — see the
  script template's narration conventions.

## Workflow summary

1. From the script, list every audio moment → cue sheet rows.
2. Source or license each cue; register in `asset-registry.json`; BLOCKED
   cues stop here.
3. Place cues in the timeline per-track.
4. Mix: track levels → ducking → loudnorm two-pass.
5. Layer verification → full-mix verification → QC report.
6. Deliver: final mix + cue sheet (attribution source) with the package.
