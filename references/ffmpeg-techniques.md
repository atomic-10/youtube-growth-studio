# FFmpeg Techniques for This Plugin

Practical FFmpeg patterns used by the production commands. All examples use
placeholders — replace `INPUT`, `OUTPUT`, `SCENE_XX`, etc. with real paths.
Verify every command on a short test clip before a full render; filter
graphs are sensitive to argument order and escaping (especially on Windows,
where `%` must be doubled in scripts and long filter graphs may need
escaping of commas inside `zoompan`/`drawtext`).

Check availability first — the plugin never claims an uninstalled tool
works:

```
ffmpeg -version
ffprobe -version
```

---

## 1. Scene assembly (concat)

For scenes rendered as separate files with identical resolution/fps/pixel
format, use the concat demuxer (re-encodes once, safe):

`concat_list.txt`:
```
file 'SCENE_01.mp4'
file 'SCENE_02.mp4'
file 'SCENE_03.mp4'
```

```
ffmpeg -f concat -safe 0 -i concat_list.txt -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k OUTPUT.mp4
```

If sources have differing codecs/params, normalize first or use the concat
*filter*:

```
ffmpeg -i SCENE_01.mp4 -i SCENE_02.mp4 -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" OUTPUT.mp4
```

## 2. Filter graph building blocks

Multiple filters chain with commas; parallel branches join with semicolons
and labeled pads. Build graphs incrementally — add one filter, test,
repeat.

### Ken Burns / slow zoom (zoompan)

Slow push-in on a still (2x supersample to reduce jitter; 25s at 25fps
from a 1920x1080 still, zoom 1.0 → 1.1):

```
ffmpeg -loop 1 -i STILL.png -filter_complex "scale=3840:-2,zoompan=z='min(zoom+0.0004,1.1)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=25*25:s=1920x1080:fps=25" -t 25 -c:v libx264 -crf 18 -pix_fmt yuv420p SCENE.mp4
```

Notes: `d` is frames per input image; jitter is minimized by upscaling
first and using fractional expressions.

### Static overlay (logo, lower-third PNG)

```
ffmpeg -i INPUT.mp4 -i OVERLAY.png -filter_complex "[0:v][1:v]overlay=W-w-40:40:enable='between(t,2,10)'" -c:a copy OUTPUT.mp4
```

`enable` limits the overlay to a time window.

### Animated overlay (fade-in PNG, loop cycle)

```
ffmpeg -i INPUT.mp4 -loop 1 -i OVERLAY.png -filter_complex "[1:v]format=rgba,fade=t=in:st=2:d=0.5:alpha=1[ov];[0:v][ov]overlay=40:H-h-60:enable='between(t,2,12)'" -c:a copy OUTPUT.mp4
```

### Crossfade between scenes (xfade)

Both inputs need identical resolution, fps, and pixel format; total
duration shrinks by the transition length:

```
ffmpeg -i A.mp4 -i B.mp4 -filter_complex "[0:v][1:v]xfade=transition=fade:duration=0.5:offset=9.5[v]" -map "[v]" OUTPUT.mp4
```

`offset` = (duration of A) − (transition duration). Audio can be
crossfaded with `acrossfade=d=0.5`.

### Color grading (eq + curves + vignette)

```
ffmpeg -i INPUT.mp4 -vf "eq=contrast=1.06:brightness=0.01:saturation=1.1,curves=preset=increase_contrast,vignette=PI/5" -c:a copy GRADED.mp4
```

Apply grading uniformly across scenes — per-scene grading differences are
a QC failure (see `qc-standards-guide.md`).

### Scale/pad for mixed sources

```
ffmpeg -i INPUT.mp4 -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1" OUTPUT.mp4
```

## 3. Audio mixing

### Simple multi-track mix (amix with weights)

```
ffmpeg -i NARRATION.wav -i MUSIC.wav -i SFX.wav -filter_complex "[0:a]volume=1.0[n];[1:a]volume=0.25[m];[2:a]volume=0.8[s];[n][m][s]amix=inputs=3:duration=longest:normalize=0[mix]" -map "[mix]" MIX.wav
```

**`normalize=0` matters:** default amix renormalizes volumes (divides by
input count), silently changing your balance. With `normalize=0`, control
levels explicitly.

### Ducking music under narration (sidechaincompress)

```
ffmpeg -i NARRATION.wav -i MUSIC.wav -filter_complex "[1:a]volume=0.35[m];[0:a]asplit=2[nar][key];[m][key]sidechaincompress=threshold=0.05:ratio=8:attack=20:release=400[ducked];[nar][ducked]amix=inputs=2:duration=longest:normalize=0" DUCKED.wav
```

Music dips when narration speaks and recovers during pauses.

### Loudness normalization to YouTube standard (-14 LUFS)

Two-pass for accuracy. Pass 1 — measure:

```
ffmpeg -i MIX.wav -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2>&1
```

Read `input_i`, `input_tp`, `input_lra`, `input_thresh` from the JSON
output. Pass 2 — apply with measured values (linear mode):

```
ffmpeg -i MIX.wav -af "loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=MEASURED_I:measured_TP=MEASURED_TP:measured_LRA=MEASURED_LRA:measured_thresh=MEASURED_THRESH:linear=true" -ar 48000 FINAL_MIX.wav
```

Targets: **-14 LUFS integrated, -1.0 dBTP ceiling** (see
`audio-design-guide.md`). Always verify the result by re-measuring.

## 4. Subtitles

Burn in a styled SRT/ASS:

```
ffmpeg -i INPUT.mp4 -vf "subtitles=SUBS.srt:force_style='FontName=Arial,FontSize=22,PrimaryColour=&HFFFFFF&,OutlineColour=&H80000000&,Outline=2'" -c:a copy OUTPUT.mp4
```

On Windows, escape the path colon: `subtitles='C\:/path/SUBS.srt'`. For
YouTube uploads, keep a separate SRT sidecar file (uploadable, selectable)
— burning in is for previews or stylistic necessity, not the default
deliverable.

## 5. QC decode test (full integrity check)

A file can look fine in a player while containing corrupt frames players
silently mask. The full-decode test decodes every frame and packet:

```
ffmpeg -v error -i FILE.mp4 -f null - 2>decode_errors.txt
```

- Exit code 0 and empty output → file decodes cleanly.
- Any output is a defect: investigate before this file is used or shipped.
  This test is a mandatory QC item (`qc-standards-guide.md`).

Also verify streams and duration:

```
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_name,width,height,r_frame_rate,channels -of default=noprint_wrappers=1 FILE.mp4
```

## 6. Contact sheet generation (tile montage)

For the human visual QC pass — one image with frames sampled every N
seconds (here: every 10s, 6x5 grid):

```
ffmpeg -i INPUT.mp4 -vf "fps=1/10,scale=480:-1,tile=6x5" -frames:v 1 CONTACT_SHEET.jpg
```

Adjust `fps=1/N` so the tile count covers the duration
(frames = duration / N). For long videos, generate multiple sheets. The
contact sheet is reviewed by a human — it is evidence for the visual QC
row, not a substitute for watching.

Black/frozen-frame detection (technical QC):

```
ffmpeg -i INPUT.mp4 -vf "blackdetect=d=2:pix_th=0.10" -an -f null - 2>&1 | findstr blackdetect
ffmpeg -i INPUT.mp4 -vf "freezedetect=n=-60dB:d=3" -an -f null - 2>&1 | findstr freezedetect
```

## 7. Low-res preview render

For creator approval before the expensive final render — 540p, faster
preset, watermarked optional:

```
ffmpeg -i MASTER_INPUT.mp4 -vf "scale=960:540" -c:v libx264 -crf 26 -preset veryfast -c:a aac -b:a 128k -movflags +faststart PREVIEW.mp4
```

Preview renders exist solely to validate content, timing, and audio
balance. They are never the upload file, and their artifacts (softness,
banding at crf 26) are expected — do not judge visual quality of the
master from a preview.

## Troubleshooting quick reference

| Symptom | Usual cause |
|---|---|
| `No such filter` / unknown option | Old FFmpeg build; check `ffmpeg -version`, update |
| Filter graph parse error on Windows | Unescaped `:` in file paths, unquoted `%`, trailing spaces in filter string |
| Audio drift after concat | Source fps/timebase mismatch; normalize sources to identical fps first |
| amix output too quiet | Default renormalization; use `normalize=0` with explicit `volume` |
| zoompan jitter | Upscale before zoompan; use smooth fractional zoom expressions |
| xfade fails | Inputs differ in resolution/fps/pix_fmt; normalize both first |
