# youtube-production-mcp

Local MCP production server for the YouTube Growth & Production Studio plugin.

It exposes 15 tools to Claude Code (via the Model Context Protocol) for
FFmpeg-based scene rendering, timeline assembly, audio mixing, subtitle
handling, QC checks, and job tracking.

> **Note:** This package is plain ESM JavaScript — no build step.
> The `.mcp.json` entry must point at `src/index.js` (not `dist/`).
> If your `.mcp.json` still says `dist/index.js`, update it to `src/index.js`.

## Install

```powershell
cd servers\production-mcp
npm install
```

No further build or bundling is required.

## Environment variables

All secrets and paths come from environment variables only. There are no
hardcoded credentials in this package.

| Variable | Required | Description |
|---|---|---|
| `YGS_ALLOWED_ROOTS` | **Yes** | Semicolon-separated list of absolute directory paths that this server is allowed to read from and write to. All inputs and outputs are validated against this list. |
| `YGS_FFMPEG_PATH` | No | Explicit path to `ffmpeg`. If omitted, the server looks for `ffmpeg` on `PATH`. |
| `YGS_FFPROBE_PATH` | No | Explicit path to `ffprobe`. If omitted, the server looks for `ffprobe` on `PATH`. |

### Example (Windows winget)

```powershell
$env:YGS_ALLOWED_ROOTS = "C:\projects\my-youtube-project"
$env:YGS_FFMPEG_PATH   = "$env:LOCALAPPDATA\Microsoft\WinGet\Links\ffmpeg.exe"
$env:YGS_FFPROBE_PATH  = "$env:LOCALAPPDATA\Microsoft\WinGet\Links\ffprobe.exe"
```

If FFmpeg/FFprobe are already on `PATH` you can omit the last two variables.

## `.mcp.json` (plugin root)

The plugin's `.mcp.json` should look like this after installation:

```json
{
  "mcpServers": {
    "youtube-production": {
      "command": "node",
      "args": ["${CLAUDE_PLUGIN_ROOT}/servers/production-mcp/src/index.js"],
      "env": {
        "YGS_ALLOWED_ROOTS": "${YGS_ALLOWED_ROOTS}",
        "YGS_FFMPEG_PATH": "${YGS_FFMPEG_PATH}",
        "YGS_FFPROBE_PATH": "${YGS_FFPROBE_PATH}"
      }
    }
  }
}
```

## Tools

| Tool | What it does |
|---|---|
| `inspect_environment` | Reports OS, Node version, ffmpeg/ffprobe presence and version, allowed roots, and optional renderer detection. |
| `list_available_renderers` | Lists which renderers are available (ffmpeg always, remotion/blender if detected) and which modes each supports. |
| `inspect_media` | Runs ffprobe on a single file and returns the full JSON stream report. |
| `validate_assets` | Walks a directory (optionally recursive) and ffprobes every media file; returns per-asset status. |
| `create_production_job` | Registers a job in the JSONL log and returns the job id. |
| `render_scene` | Renders a single scene from a safe parameter model. The `filter` field must be a single filter chain — semicolons, pipes, and shell metacharacters are rejected. |
| `render_preview` | Renders a timeline JSON to a low-res preview (480p) at `<project>/out/preview.mp4`. Can re-run without the overwrite flag. |
| `render_final` | Renders a timeline JSON to full quality (1080p) at `<project>/out/final.mp4`. Refuses to run if the preview or QC report (`<project>/.ygs/qc_report.json`) do not yet exist. |
| `inspect_render` | ffprobe + decode integrity test on a rendered file. |
| `create_audio_mix` | Builds an ffmpeg `amix`/`adelay`/`volume`/`alimiter` filter graph from a spec JSON and renders a mix. |
| `assemble_timeline` | Wrapper around `render_preview` or `render_final` that accepts a mode parameter. |
| `generate_subtitles` | Takes an SRT or VTT file and either burns it into a video (hardcode) or produces a sidecar copy. **This tool never translates subtitles** — feed it already-localized content. |
| `run_video_qc` | Full QC battery: stream checks, decode integrity, two-pass loudnorm, black-frame detection, freeze detection. Writes a structured report to `<project>/.ygs/qc_report.json` if a project is given. |
| `export_production_report` | Reads `<project>/.ygs/jobs.log` and produces a markdown production report at `<project>/.ygs/production_report.md`. |
| `cancel_job` | Cancels a running job by id (sends SIGTERM, escalates to SIGKILL after 2 s). |

## Security model

The server is designed so that untrusted input from the LLM can never lead to
arbitrary command execution:

### Command allowlist

Only three executables can ever be spawned:

| Name | Env override | Default |
|---|---|---|
| `ffmpeg` | `YGS_FFMPEG_PATH` | `ffmpeg` on PATH |
| `ffprobe` | `YGS_FFPROBE_PATH` | `ffprobe` on PATH |
| `node` | `YGS_NODE_PATH` | `node` on PATH (Remotion only) |

Any other name passed to `resolveExecutable` throws `SecurityError`. All
spawns use `shell: false` and argument arrays — never a shell string.

### Path validation

Every file path that enters the server is validated:

1. **Lexical check** — explicit `..` segments are rejected before resolution.
2. **Containment check** — the resolved absolute path must be inside one of
   the `YGS_ALLOWED_ROOTS` directories.
3. **Symlink-escape check** — the nearest existing ancestor is realpath'd and
   re-checked against the allowed roots, so a symlink pointing outside the
   sandbox is detected.
4. **Existence check** — by default the path must exist. Output paths may be
   non-existent only when the caller explicitly passes
   `{ mustExist: false, allowMissing: true }`.

### Filter-graph validation

Filter strings are split into two tiers:

- **Caller-supplied** (`render_scene.filter`): may not contain `;`, `|`, `&`,
  backticks, `$`, `(`, `)`, `<`, `>`, `!`, newlines, or null bytes. Must be a
  single filter chain, max 20 000 characters.
- **Internally composed** (timeline, audio mix, subtitles): may use `;`, `|`,
  `[`, `]`, `=`, `,` (legitimate ffmpeg syntax) but still rejects `&`,
  backticks, `$`, `<`, `>`, newlines, and null bytes as defense-in-depth.

### Approval markers

An output file with a sibling `.approved` marker file cannot be overwritten,
even when `overwrite: true` is explicitly passed. To re-render an approved
output, delete the marker first. This applies to `render_scene`,
`render_final`, `render_preview`, `generate_subtitles`, and `create_audio_mix`.

### Secret scrubbing

The `scrub()` function strips values of environment variables whose names
match known secret patterns (`key`, `secret`, `token`, `password`,
`credential`, `auth`, `cookie`, `session`, `private`, etc.) from any error or
log string before it is returned to the LLM. No environment dump is ever
included in tool output.

### Job log

Every job appends JSONL events to `<project>/.ygs/jobs.log`. The log contains
job id, tool name, a summarised (redacted) arg summary, and timestamps. It does
not contain raw environment variables or full filesystem paths.

## Limitations

- **No AI voice generation.** Voice work is out of scope for this server.
- **No subtitle translation.** `generate_subtitles` burns or copies existing
  SRT/VTT files; it does not translate them.
- **Remotion and Blender** are detected but not wired up in the current
  release; only FFmpeg renderers are active.
- **Windows only tested.** The code is platform-aware but has been developed
  and tested on Windows 10 / Node 18+.

## Running tests

```powershell
cd servers\production-mcp
node test/smoke.mjs
```

This runs the security-module unit tests with plain Node `assert`. No test
framework is required.
