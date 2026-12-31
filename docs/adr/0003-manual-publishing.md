# ADR 0003: Manual-Only Publishing (No Auto-Upload)

## Status

Accepted

## Context

The plugin produces complete publishing packages (titles, descriptions, thumbnails, chapters, captions, metadata). Should it also upload to YouTube via API?

## Decision

Publishing remains strictly manual. The plugin never uploads, schedules, or modifies channel content.

## Consequences

### Positive

- Creator retains full control and approval at every step
- No OAuth token management, scope creep, or token rotation issues
- No risk of accidental publishes, quota exhaustion, or API policy violations
- Plugin works without any YouTube API credentials
- Clear capability boundary: "we prepare, you publish"

### Negative

- Extra manual step for creators
- No automated scheduling or batch publishing
- Can't provide post-publish analytics correlation automatically

### Neutral

- Analytics review (stage 23) still works with creator-provided data
- Publishing package format is API-compatible if creator uses tools

## Links

- Related: CAPABILITIES.md capability #17 (NOT IMPLEMENTED by design)
- Related: PRODUCTION-WORKFLOW.md stages 21, 22
- Related: CONTRIBUTING.md rule "Keep publishing manual"
