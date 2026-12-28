# YouTube Growth & Production Studio

A modular Claude Code plugin for YouTube research, audience strategy, scripting, calendars, storyboards, editing, Shorts, localization, QA, and analytics. Creator approval gates protect expensive operations and publishing remains manual.

![Workflow overview (illustration, not a UI screenshot)](docs/screenshots/workflow-overview.svg)

## Install

Install the marketplace and plugin with:

```text
/plugin marketplace add navedul606/youtube-growth-studio
/plugin install youtube-growth-studio --marketplace navedul606/youtube-growth-studio
```

## Creator workflows

- `/content-calendar` plans a realistic, evidence-aware upload calendar.
- `/shorts-package` extracts standalone short-form candidates from approved scripts or final timelines.
- `/localize-video` adapts scripts, captions, and metadata for a chosen locale with claim-parity checks.
- `/channel-workspace` keeps channel artifacts separated and resumable.
- `/retention-review` interprets authorized retention data without claiming causation.
- `/delivery-pack` builds a manifest of existing handoff files and blockers.

The plugin does not schedule or publish automatically. External media providers and analytics credentials are optional and must be configured by the creator.

## Checks

GitHub Actions runs manifest/reference checks, MCP security smoke tests, and the FFmpeg render/QC end-to-end test on pushes and pull requests.

## Requirements

- Claude Code
- Node.js 18.17 or newer for the local production MCP server
- FFmpeg and FFprobe for render and media QC workflows

## Safety

The production MCP server restricts file access to `YGS_ALLOWED_ROOTS`. Never commit credentials or private channel analytics. Configure secrets through local environment variables. Publishing is manual and creator controlled.

See `docs/CAPABILITIES.md` for supported and partial features.


