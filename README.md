# YouTube Growth & Production Studio

A modular Claude Code plugin for YouTube topic research, scripting, channel voice, storyboards, audio, editing, QA, packaging, and analytics. Creator approval gates protect expensive operations and publishing remains manual.

## Install

After publishing, install with:

```text
/plugin marketplace add navedul606/youtube-growth-studio
/plugin install youtube-growth-studio --marketplace navedul606/youtube-growth-studio
```

## Requirements

- Claude Code
- Node.js 18.17 or newer for the local production MCP server
- FFmpeg and FFprobe for render and media QC workflows

## Safety

The production MCP server restricts file access to `YGS_ALLOWED_ROOTS`. Never commit credentials or private channel analytics. Configure secrets through local environment variables. Publishing is manual and creator controlled.

See `docs/CAPABILITIES.md` for supported and partial features.

