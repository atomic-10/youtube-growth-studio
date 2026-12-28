# Tests

## End-to-end render test (real video)

```powershell
node tests\e2e\render-e2e.mjs
```

Renders a miniature full production with FFmpeg and verifies 14 checks
including full-decode QC and loudness. Requires ffmpeg/ffprobe on PATH (or
`YGS_FFMPEG_PATH` / `YGS_FFPROBE_PATH`). Results: docs/E2E-TEST-RESULTS.md.

## MCP server smoke test (security logic)

```powershell
cd servers\production-mcp
npm install
node test\smoke.mjs
```

Verifies path validation (traversal, outside-allowed-roots rejection) and
the command allowlist. Requires `npm install` first.

## What is NOT covered by automation

- Editorial/visual QC — requires human review of the contact sheet by design.
- Publishing — never automated.
- Remotion / Blender paths — REQUIRES EXTERNAL TOOL; their integrations are
  exercised only when those tools are installed.
- Claude-side agent/skill behavior — verified by running the commands in a
  session; the manifest validates via `claude plugin validate`.
