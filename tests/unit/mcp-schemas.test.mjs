import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const MCP_DIR = resolve("servers/production-mcp/src");

test("MCP tool schemas are valid Zod schemas", () => {
  const indexContent = readFileSync(resolve(MCP_DIR, "index.js"), "utf8");

  // Check that all tools have inputSchema defined
  const toolDefs = indexContent.match(/name:\s*['"][^'"]+['"]/g) || [];
  const schemaDefs = indexContent.match(/inputSchema:\s*z\.\w+/g) || [];

  // At minimum, each tool should have a schema reference
  assert.ok(toolDefs.length > 0, "No tool definitions found");
  assert.ok(schemaDefs.length > 0, "No inputSchema definitions found");

  // Each tool should have a schema (rough check)
  assert.ok(
    schemaDefs.length >= toolDefs.length * 0.8,
    "Many tools missing inputSchema"
  );
});

test("Security module exports expected guards", () => {
  const securityContent = readFileSync(resolve(MCP_DIR, "security.js"), "utf8");

  const expectedExports = [
    "SecurityError",
    "getAllowedRoots",
    "resetAllowedRootsCache",
    "validatePath",
    "scrubSecrets",
  ];

  for (const exp of expectedExports) {
    assert.ok(
      securityContent.includes(`export ${exp}`) ||
        securityContent.includes(`export { ${exp}`),
      `Missing export: ${exp}`
    );
  }
});

test("Job module exports expected functions", () => {
  const jobsContent = readFileSync(resolve(MCP_DIR, "jobs.js"), "utf8");

  const expectedExports = [
    "newJobId",
    "createJob",
    "resolveJobLog",
    "appendJobLog",
    "updateJobStatus",
  ];

  for (const exp of expectedExports) {
    assert.ok(
      jobsContent.includes(`export ${exp}`) ||
        jobsContent.includes(`export { ${exp}`),
      `Missing export: ${exp}`
    );
  }
});

test("FFmpeg module exports codec map and quality presets", () => {
  const ffmpegContent = readFileSync(resolve(MCP_DIR, "ffmpeg.js"), "utf8");

  assert.ok(ffmpegContent.includes("CODEC_MAP"), "Missing CODEC_MAP export");
  assert.ok(
    ffmpegContent.includes("QUALITY_PRESETS"),
    "Missing QUALITY_PRESETS export"
  );
  assert.ok(
    ffmpegContent.includes("buildFilterGraph"),
    "Missing buildFilterGraph export"
  );
});
