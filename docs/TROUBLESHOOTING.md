# Troubleshooting Guide

## Common Issues

### MCP Server Won't Start

**Error**: `Connection refused` or `MCP server not found`
**Fix**:

1. Ensure Node.js 18.17+ installed: `node -v`
2. Run `cd servers/production-mcp && npm install`
3. Check `YGS_ALLOWED_ROOTS` is set (semicolon-separated absolute paths)
4. Verify FFmpeg in PATH: `ffmpeg -version`

### Permission Errors on File Operations

**Error**: `EACCES: permission denied` or `Path not in allowed roots`
**Fix**:

1. Set `YGS_ALLOWED_ROOTS=C:\Videos;D:\Projects` (Windows) or `/home/user/videos:/home/user/projects` (Linux/macOS)
2. Paths must be absolute, semicolon-separated (Windows) or colon-separated (Unix)
3. Restart Claude Code after changing env var

### FFmpeg Not Found

**Error**: `ffmpeg: command not found` or `FFmpeg executable not found`
**Fix**:

- **Windows**: `winget install Gyan.FFmpeg` or download from gyan.dev
- **macOS**: `brew install ffmpeg`
- **Linux**: `sudo apt install ffmpeg` / `sudo dnf install ffmpeg`
- Verify: `ffmpeg -version` shows version info

### Agent Reference Check Fails

**Error**: `Agent reference check failed: X references missing`
**Fix**:

1. Run `node scripts/check-agent-refs.mjs` for details
2. Ensure all `.md` files in `agents/` are referenced in commands/skills
3. New agents need corresponding command/skill entries

### Render/E2E Test Fails

**Error**: `Render test failed` or `QC check failed`
**Fix**:

1. Verify FFmpeg 5.0+ with filtergraph support
2. Check temp directory has write permissions
3. Run `node tests/e2e/render-e2e.mjs` with `--verbose` for details

### Pre-commit Hook Fails

**Error**: `husky - pre-commit hook failed`
**Fix**:

1. Run `npm run format` to auto-fix formatting
2. Run `npm run check:agents` to validate references
3. Run `npm run test:mcp` to verify MCP tests pass

## Environment Variables

| Variable            | Required | Description                                              |
| ------------------- | -------- | -------------------------------------------------------- |
| `YGS_ALLOWED_ROOTS` | Yes      | Semicolon/colon-separated absolute paths for file access |
| `NODE_ENV`          | No       | Set to `production` for MCP server                       |

## Getting Help

1. Check [Capabilities & Limitations](CAPABILITIES.md) for what's tested
2. Check [Production Workflow](PRODUCTION-WORKFLOW.md) for stage requirements
3. Open a [Question issue](https://github.com/navedul606/youtube-growth-studio/issues/new?template=question.yml)
4. Search existing issues for similar problems
