# Setup Guide

## 1. Plugin installation

Local development:

```powershell
claude --plugin-dir "C:\Users\naved\New folder\youtube-growth-studio"
```

Or from a published marketplace (after the repo is pushed to GitHub):

```powershell
claude plugin install youtube-growth-studio --marketplace <owner>/<repo>
```

## 2. Required environment variables

| Variable | Required | Meaning |
|---|---|---|
| `YGS_ALLOWED_ROOTS` | **Yes** | Semicolon-separated absolute paths the production server may read/write. Example: `C:\Users\naved\Videos\ygs-projects` |
| `YGS_FFMPEG_PATH` | No | Full path to `ffmpeg.exe`. Defaults to `ffmpeg` on PATH. |
| `YGS_FFPROBE_PATH` | No | Full path to `ffprobe.exe`. Defaults to `ffprobe` on PATH. |

Credentials for optional integrations (YouTube Analytics API) are read from
environment variables only and are never written to logs or files.

Set them for the session before starting Claude:

```powershell
$env:YGS_ALLOWED_ROOTS = "C:\Users\naved\Videos\ygs-projects"
claude --plugin-dir "C:\Users\naved\New folder\youtube-growth-studio"
```

## 3. Production server dependencies

The MCP server lives in `servers/production-mcp/`. Install its dependencies
once:

```powershell
cd "C:\Users\naved\New folder\youtube-growth-studio\servers\production-mcp"
npm install
```

If the MCP server fails to connect, Claude will still work — plugin skills,
agents, and commands are all usable — but rendering/QC tool calls will be
unavailable. The server tells you honestly which tools are missing.

## 4. Media tooling

| Tool | Check | Install |
|---|---|---|
| FFmpeg | `ffmpeg -version` | `winget install Gyan.FFmpeg` |
| Remotion (optional) | `npx remotion --version` inside a project | `npm install remotion` per project |
| Blender (optional) | `blender --version` | `winget install BlenderFoundation.Blender` |

The plugin checks for these at runtime and reports capabilities honestly.
Features that need an uninstalled tool are marked REQUIRES EXTERNAL TOOL —
they are never simulated.

## 5. First project

1. Create a project folder inside one of your `YGS_ALLOWED_ROOTS`.
2. Run `/channel-audit` once to build your channel profile.
3. Run `/find-topics` and `/research-topic` to pick and verify a topic.
4. Follow the commands in order; `/production-status` shows where you are
   at any time. Every stage leaves a resumable checkpoint.

## 6. Verifying the install

- `claude plugin validate <plugin folder>` — manifest and structure check.
- `node servers/production-mcp/test/smoke.mjs` — security-logic smoke test.
- `/render-preview` on the test project (see tests/) — end-to-end render proof.
