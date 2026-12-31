# Migration Guide

## Version 0.x → 0.x (Plugin Updates)

### Before Updating

1. Backup your `YGS_ALLOWED_ROOTS` configuration
2. Note any custom templates in `templates/` you've modified
3. Check [CHANGELOG.md](../CHANGELOG.md) for breaking changes

### After Updating

1. Run `npm install` at repo root
2. Run `cd servers/production-mcp && npm install`
3. Run `npm run check:agents` to validate references
4. Run `npm run test:mcp` to verify MCP server
5. Restart Claude Code to reload plugin

### Breaking Changes by Version

#### 0.2.0 (Planned)

- `YGS_ALLOWED_ROOTS` format changed: now requires explicit semicolon-separated paths (no wildcards)
- Old `~` home expansion removed; use absolute paths

#### 0.1.0 → 0.1.x (Patch)

- No breaking changes expected
- New commands/agents added non-disruptively

## Template Migrations

If you customized templates in `templates/`, compare with upstream:

```bash
git diff HEAD~1 templates/your-custom-template.md
```

Re-apply customizations to new template versions.

## MCP Server Migration

The MCP server protocol is versioned. If protocol version changes:

1. Update `.mcp.json` protocol version
2. Reinstall plugin in Claude Code: `/plugin install youtube-growth-studio`
3. Restart Claude Code

## Config Migration

### Old Config (pre-0.1.0)

```json
// .claude-plugin/old-config.json
{
  "allowedPaths": ["C:/Videos"]
}
```

### New Config (0.1.0+)

Use environment variable `YGS_ALLOWED_ROOTS` instead.

## Rollback

If update breaks your workflow:

```bash
git checkout <previous-tag>
npm install
cd servers/production-mcp && npm install
```

Then report issue with `[Bug]` template.
