# ADR 0002: FFmpeg for 2D Animation and Rendering

## Status

Accepted

## Context

The plugin needs to render 2D animations, motion graphics, and video compositions. Options considered:

1. FFmpeg filtergraphs (native, no extra deps)
2. Remotion (React-based, requires Node.js + browser engine)
3. Blender (3D, overkill for 2D)
4. Custom Canvas/WebGL renderer (high maintenance)

## Decision

Use FFmpeg filtergraphs as the primary 2D animation/rendering engine. Remotion as optional for React-based motion graphics. Blender for 3D only.

## Consequences

### Positive

- Zero external runtime dependencies beyond FFmpeg (widely available)
- Filtergraphs are declarative, reproducible, version-controllable
- Fast, hardware-accelerated on most platforms
- Single binary handles transcoding, filtering, compositing, encoding
- No browser/Node.js runtime needed for core rendering

### Negative

- Filtergraph syntax is complex; steep learning curve
- Limited vector/text layout compared to Remotion/CSS
- Debugging filtergraphs is harder than React components
- Complex animations require intricate filter chains

### Neutral

- Remotion available as opt-in for teams preferring React
- Blender pipeline separate for 3D needs

## Links

- Related: CAPABILITIES.md capabilities #8, #9, #10
- Related: PRODUCTION-WORKFLOW.md stages 13, 14, 19
