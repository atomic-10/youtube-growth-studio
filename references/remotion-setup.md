# Remotion Setup Guide — 2D Motion Graphics

Remotion renders React-based motion graphics to video. This plugin uses it
for programmatic 2D scenes: animated diagrams, kinetic text, character
motion from storyboard specs, lower-thirds, transitions.

**Honest status note (read first):** Remotion is an optional external
tool. It does **not** ship with this plugin. Until you install it and run
`npm install` inside the Remotion project, **all Remotion-based features
are unavailable** — the plugin will say so rather than pretend to render.
Check availability honestly:

```
node --version
```

and inside the Remotion project directory:

```
npx remotion versions
```

If these fail or the project does not exist, Remotion features are
UNAVAILABLE. Use FFmpeg-based fallbacks where they exist, and say plainly
what could not be produced.

## Prerequisites

- **Node.js ≥ 18** (check `node --version`). Remotion releases specify a
  minimum; use an LTS release.
- A project directory for the Remotion workspace, inside your configured
  `YGS_ALLOWED_ROOTS` so the production server may write there.
- Chrome/Chromium headless (Remotion downloads a compatible headless
  browser on first render; allow network access for that, or configure a
  local Chrome executable).

## Project setup

Run inside an empty dedicated directory (never mix with downloaded or
untrusted content):

```
npm init video@latest
```

or add Remotion to an existing project:

```
npm install @remotion/cli remotion react react-dom
```

After install, verify:

```
npx remotion versions
```

## Project structure mapped to this plugin

```
remotion-project/
  package.json
  remotion.config.ts        # image format, codec, concurrency settings
  src/
    Root.tsx                # registers one <Composition> per scene
    compositions/
      Scene01.tsx           # one file per storyboard scene
      Scene02.tsx
      ...
    components/             # shared: CharacterAvatar, KineticText, Chart
    styles/                 # shared palette constants from the design bible
  public/
    assets/                 # copied from the asset registry (licensed only)
```

**Composition-per-scene mapping.** Each storyboard scene
(`templates/storyboard-template.json`) maps to exactly one `<Composition>`
with:

- `id`: the scene id (`"SCENE_03"`)
- `durationInFrames`: (scene end − start, in seconds) × `fps`
- `fps`: matching the timeline template (typically 30)
- `width`/`height`: matching the project resolution (1920×1080 or 3840×2160)

`Root.tsx` registers scenes in storyboard order. Shared constants (palette
hexes, character proportions) come from the character bible exports —
never re-typed from memory, so a palette change propagates from one file.

**Character usage rules:** characters appear only per their reference
sheet and only with APPROVED (locked) status. A scene referencing a
DRAFT/PENDING character is a blocker, not a shortcut.

## Preview

Studio preview (live-reload, no render):

```
npx remotion studio
```

Open the shown local URL, select a composition, scrub. Preview validates
timing and layout — it is not a quality check and not an approval render.

## Preview render (approval gate)

Low-resolution render of one scene or the full sequence for creator
review:

```
npx remotion render <composition-id> out/preview/SCENE_03-preview.mp4 --scale=0.5 --jpeg-quality=70
```

## Final render

Full quality, per scene (then assemble with FFmpeg per
`ffmpeg-techniques.md`), or the full composition:

```
npx remotion render SCENE_03 out/scenes/SCENE_03.mp4 --codec=h264 --crf=16
npx remotion render Main out/master-full.mp4 --codec=h264 --crf=16
```

- `--crf=16` or lower for master quality; `--concurrency` controls parallel
  rendering (more RAM/CPU used).
- For long videos, render per-scene and concat — a failed 20-minute render
  resuming from zero wastes far more than per-scene checkpoints.

## Checkpoint and resumability discipline

- Render each scene to `out/scenes/SCENE_XX.mp4` and verify each file
  (`ffmpeg -v error -i FILE -f null -`) before moving on.
- Record completion in the production checklist — an interrupted session
  resumes from the last verified scene, never re-renders verified work.
- Rendered scenes are outputs of approved creative. If the storyboard or
  script changed, affected scenes must be re-approved, not silently
  re-rendered over.

## Cost and performance honesty

- Final renders are compute-expensive. The plugin asks for explicit
  approval before long/high-resolution renders — a 10-minute 4K Remotion
  render can run for a long time on a laptop.
- If Remotion is not installed, the plugin's honest output is: which scenes
  could not be produced, what FFmpeg fallback (if any) exists, and that
  Remotion must be installed to complete them. Never claim a Remotion
  render happened without the verified output files existing and passing
  the decode test.

## Common setup failures

| Symptom | Fix |
|---|---|
| `npx remotion` not found | Run inside the project dir where remotion is in `node_modules`, or install globally |
| Headless browser download fails | Set a local Chrome via Remotion config or allow network; check proxy settings |
| Render OOM / killed | Lower `--concurrency`, close other apps, render per-scene |
| Fonts missing in render | Install fonts for the rendering user; web fonts need `@remotion/google-fonts` or local files in `public/` |
| Windows path errors | Use forward slashes in Remotion CLI paths, or quote backslash paths |
