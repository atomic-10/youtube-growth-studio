# Plugin specification

## Product

YouTube Growth & Production Studio is a Claude Code plugin that organizes creator workflows from channel strategy through production handoff. It supplies Markdown instructions, specialist agents, slash commands, reusable templates, and an optional local MCP server for media operations.

## Inventory

| Component | Count | Role |
|---|---:|---|
| Agents | 21 | Focused review and production roles |
| Commands | 32 | Creator-invoked workflow entry points |
| Skills | 17 | Reusable instructions and procedures |
| MCP tools | 15 | Local media and project operations |

Counts describe the repository at the time of this release and can change as features are added.

## Inputs

- Creator instructions, channel context, topic briefs, and approval decisions.
- Creator-provided scripts, media, project files, and delivery assets.
- Optional authorized analytics exports or integrations, when configured.
- Local media paths located inside configured allowed roots.

## Outputs

- Markdown plans, research notes, scripts, review reports, and checklists.
- Structured project artifacts such as storyboard/timeline data and delivery manifests.
- Rendered media and QC reports when the required local tools are installed.

The plugin does not promise audience growth or fabricate search, performance, or analytics data. Missing evidence or unavailable integrations must be labeled as unavailable or uncertain.

## Runtime and configuration

| Setting | Required | Purpose |
|---|---|---|
| Claude Code | Yes | Loads commands, skills, agents, and MCP configuration |
| Node.js 18.17+ | For MCP server | Runs the local production server |
| `YGS_ALLOWED_ROOTS` | For file tools | Semicolon-separated absolute paths the server can access |
| `YGS_FFMPEG_PATH` | No | Custom FFmpeg executable path; otherwise resolve `ffmpeg` from PATH |
| `YGS_FFPROBE_PATH` | No | Custom FFprobe executable path; otherwise resolve `ffprobe` from PATH |
| FFmpeg / FFprobe | For media tools | Render, probe, and quality-control media |
| Blender / Remotion | Optional | Separate workflows that need those tools |

Exact setup steps are in [SETUP.md](SETUP.md).

## Trust boundaries

1. The creator supplies the project root allowlist before file operations.
2. The MCP server resolves and checks paths against that allowlist.
3. Agent instructions may propose actions, but creator approval gates control costly or consequential stages.
4. Uploading, scheduling, or changing a YouTube channel is outside the plugin's implemented capabilities.

Do not place secrets, OAuth tokens, private analytics, or personal media in the public repository. Keep credentials in local environment variables and private project folders.

## Capability status

Feature status and test evidence are maintained in [CAPABILITIES.md](CAPABILITIES.md). Optional integrations must report when a dependency or credential is missing rather than implying success.

## Validation

The repository CI checks JSON manifests, agent/command references, removed entry points, MCP security smoke tests, and a small FFmpeg render/QC path. These checks do not validate the quality or accuracy of creator-specific research, scripts, or analytics interpretations.
