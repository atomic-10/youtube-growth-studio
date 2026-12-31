# Dockerfile for YouTube Production MCP Server
# Build: docker build -t youtube-production-mcp .
# Run: docker run -i --rm -v /path/to/projects:/projects -e YGS_ALLOWED_ROOTS=/projects youtube-production-mcp

FROM node:20-slim

# Install FFmpeg and dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Create non-root user
RUN groupadd -r ygs && useradd -r -g ygs ygs

# Set working directory
WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies (including devDependencies for build/test)
RUN npm ci

# Copy source code
COPY src/ ./src/
COPY test/ ./test/

# Create required directories
RUN mkdir -p /projects /app/.ygs && chown -R ygs:ygs /app /projects

# Switch to non-root user
USER ygs

# Environment variables
ENV YGS_ALLOWED_ROOTS=/projects
ENV NODE_ENV=production

# Entry point
ENTRYPOINT ["node", "src/index.js"]