# YouTube Growth & Production Studio

<p align="center">
  <strong>A Claude Code plugin for planning, researching, scripting, producing, and reviewing YouTube videos.</strong><br>
  Creator checkpoints keep the workflow reviewable. Publishing stays in your hands.
</p>

<p align="center">
  <a href="https://github.com/navedul606/youtube-growth-studio/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/navedul606/youtube-growth-studio/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/navedul606/youtube-growth-studio/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/navedul606/youtube-growth-studio"></a>
  <a href="https://github.com/navedul606/youtube-growth-studio/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <a href="https://github.com/navedul606/youtube-growth-studio/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/navedul606/youtube-growth-studio?style=social"></a>
</p>

![Workflow overview illustration](docs/screenshots/workflow-overview.svg)

> The image is a workflow diagram, not a product UI screenshot. This project runs inside Claude Code and has no standalone dashboard.

## What it helps with

| Stage | Examples |
|---|---|
| Channel strategy | Channel audit, audience profile, topic discovery, evidence-aware research |
| Writing and planning | Briefs, scripts, script review, storyboards, upload calendars |
| Production | Checkpoints, timeline assembly, render previews, media quality checks |
| Packaging | Titles, descriptions, thumbnail briefs, chapters, captions, delivery manifests |
| Growth review | Authorized analytics review, retention observations, Shorts repurposing, localization |

The repository includes **21 specialist agents**, **32 slash commands**, and **17 skills**. Agent and command names are listed in [`agents/`](agents/), [`commands/`](commands/), and [`skills/`](skills/).

## Install

In Claude Code, add the marketplace and install the plugin:

```text
/plugin marketplace add navedul606/youtube-growth-studio
/plugin install youtube-growth-studio --marketplace navedul606/youtube-growth-studio
```

Restart or open a Claude Code session, then try `/channel-audit` or `/find-topics`.

For local development, see the [setup guide](docs/SETUP.md). Configure `YGS_ALLOWED_ROOTS` before using production file tools; the server only reads or writes inside those approved folders.

## Creator workflows

| Command | Use it to |
|---|---|
| `/channel-audit` | Establish a channel profile and working context |
| `/find-topics` | Explore and score topic ideas with uncertainty stated |
| `/research-topic` | Gather and label supporting evidence |
| `/script` | Draft a structured video script |
| `/content-calendar` | Build a practical publishing calendar |
| `/shorts-package` | Turn approved source material into standalone Shorts plans |
| `/localize-video` | Adapt scripts, captions, and metadata for a locale |
| `/retention-review` | Review provided retention data without claiming causation |
| `/channel-workspace` | Organize channel work into resumable project folders |
| `/delivery-pack` | Prepare a manifest of handoff files and blockers |

See [`commands/`](commands/) for the complete command set and [`docs/PRODUCTION-WORKFLOW.md`](docs/PRODUCTION-WORKFLOW.md) for the end-to-end flow.

## Architecture

![Plugin architecture diagram](docs/screenshots/architecture-overview.svg)

Claude Code commands and skills guide the creator through the work. Specialist agents support focused stages. The optional production MCP server handles allowlisted local media operations such as probing, rendering, and QC.

## Requirements and feature boundaries

| Item | Details |
|---|---|
| Host | Claude Code with plugin support |
| Runtime | Node.js 18.17+ for the production MCP server |
| Media tools | FFmpeg and FFprobe for render and QC commands |
| Project file access | Set `YGS_ALLOWED_ROOTS` to semicolon-separated absolute paths |
| Optional tools | Blender and Remotion are required only for their respective workflows |
| Publishing | Manual only; this plugin does not upload or schedule videos |

See the [capability status and limitations](docs/CAPABILITIES.md) for what is tested, partial, or dependent on external tools. The [plugin specification](docs/PLUGIN-SPEC.md) documents inputs, outputs, boundaries, and environment settings.

## Safety and privacy

- File tools are restricted to paths inside `YGS_ALLOWED_ROOTS`.
- Existing files are protected by no-overwrite checks in guarded operations.
- Secrets should be supplied through local environment variables and must not be committed.
- Analytics review requires creator-provided, authorized data; correlation is not presented as causation.
- Publishing and channel changes remain manual and creator-approved.

For reporting a vulnerability, read [`SECURITY.md`](SECURITY.md).

## Development

```powershell
node scripts/check-agent-refs.mjs
cd servers/production-mcp
npm install
npm test
cd ../..
node tests/e2e/render-e2e.mjs
```

GitHub Actions runs manifest/reference checks, MCP security smoke tests, and the FFmpeg render/QC end-to-end check on pushes and pull requests. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a change.

## Documentation

- [Setup and configuration](docs/SETUP.md)
- [Capability status and known limitations](docs/CAPABILITIES.md)
- [Plugin specification](docs/PLUGIN-SPEC.md)
- [Production workflow](docs/PRODUCTION-WORKFLOW.md)
- [End-to-end test results](docs/E2E-TEST-RESULTS.md)
- [Changelog](CHANGELOG.md)

## License

MIT. See [`LICENSE`](LICENSE).
