## Summary

<!-- Describe the user problem and the change in 1-3 sentences -->

## Type of Change

- [ ] Bug fix
- [ ] New feature / enhancement
- [ ] Documentation update
- [ ] Refactor / cleanup
- [ ] Test addition
- [ ] CI/CD improvement

## Related Issue

<!-- Link to issue: Fixes #123, Closes #456, Related to #789 -->

## Changes Made

<!-- List key changes -->

-
-
-

## Checks Run

<!-- Run these locally before opening PR -->

- [ ] `node scripts/check-agent-refs.mjs` — passes
- [ ] `cd servers/production-mcp && npm install && npm test` — passes
- [ ] `node tests/e2e/render-e2e.mjs` — passes
- [ ] `claude plugin validate .` (if manifest/marketplace changed) — passes

## Documentation Updated

<!-- Per CONTRIBUTING.md: update relevant docs when command, agent, env var, or capability changes -->

- [ ] README.md
- [ ] docs/CAPABILITIES.md
- [ ] docs/PRODUCTION-WORKFLOW.md
- [ ] docs/PLUGIN-SPEC.md
- [ ] docs/SETUP.md
- [ ] CHANGELOG.md
- [ ] Command/agent/skill markdown files
- [ ] No doc changes needed

## Screenshots / Diagrams

<!-- Only include if showing a real interface or clearly labeled as illustration -->

## Capability Boundaries

<!-- Per CONTRIBUTING.md: keep claims evidence-aware, publishing manual, no API keys -->

- [ ] No invented metrics, trend data, or research citations
- [ ] Publishing remains manual (no upload/schedule code added)
- [ ] No API keys, OAuth tokens, private analytics, or generated customer data
- [ ] External tool dependencies documented (FFmpeg, Remotion, Blender, etc.)

## Security

- [ ] File tools respect `YGS_ALLOWED_ROOTS` allowlist
- [ ] No-overwrite checks in guarded operations
- [ ] Secrets supplied via env vars, not committed

## Checklist

- [ ] I've read CONTRIBUTING.md
- [ ] My code follows the project's style and patterns
- [ ] I've tested my changes locally
- [ ] New commands/agents have corresponding skill files if applicable
- [ ] Agent references validated (check-agent-refs.mjs passes)
