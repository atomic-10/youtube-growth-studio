// smoke.mjs — security-module unit tests.
// Run with: node test/smoke.mjs  (no test framework, plain assert)

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Create a real temp directory to use as the allowed root before any
// security.js functions are called (they cache the root list on first use).
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ygs-test-"));
fs.mkdirSync(path.join(tmp, "assets"), { recursive: true });
const dummyFile = path.join(tmp, "assets", "clip.mp4");
fs.writeFileSync(dummyFile, "x");

// Point YGS_ALLOWED_ROOTS at our temp dir before importing security.js.
// security.js reads the env var lazily and caches it, so we set it here
// first, then import the module, then reset the cache after every
// assertion that may have triggered a cache populate.
process.env.YGS_ALLOWED_ROOTS = tmp;
delete process.env.YGS_FFMPEG_PATH;
delete process.env.YGS_FFPROBE_PATH;

const {
  SecurityError,
  getAllowedRoots,
  resetAllowedRootsCache,
  isPathAllowed,
  validatePath,
  resolveExecutable,
  validateCallerFilter,
  validateComposedFilter,
  scrub,
} = await import("../src/security.js");

// ---------------------------------------------------------------------------
// isPathAllowed
// ---------------------------------------------------------------------------

// A path inside the allowed root passes the lexical containment check.
assert.ok(
  isPathAllowed(dummyFile),
  "expected path inside allowed root to be allowed",
);

// A clearly outside path fails.
const outside = path.join(os.tmpdir(), "ygs-outside-test.mp4");
assert.ok(
  !isPathAllowed(outside),
  "expected path outside allowed root to be rejected",
);

// A path containing ".." segments is rejected even if the target is inside.
const traversal = path.join(tmp, "..", tmp, "assets", "clip.mp4");
assert.ok(
  !isPathAllowed(traversal),
  "expected traversal path with '..' to be rejected",
);

// ---------------------------------------------------------------------------
// validatePath
// ---------------------------------------------------------------------------

// Valid existing path inside root: returns the resolved path.
const ok = validatePath(dummyFile);
assert.equal(ok, path.resolve(dummyFile), "validatePath should return resolved path");

// Path outside allowed root throws SecurityError.
assert.throws(
  () => validatePath(outside),
  SecurityError,
  "validatePath should throw for path outside allowed root",
);

// Path containing '..' throws SecurityError.
assert.throws(
  () => validatePath(traversal),
  SecurityError,
  "validatePath should throw for '..' traversal",
);

// Non-existent path without allowMissing throws SecurityError.
const missing = path.join(tmp, "does-not-exist.mp4");
assert.throws(
  () => validatePath(missing),
  SecurityError,
  "validatePath should throw for non-existent path by default",
);

// Non-existent path with { mustExist: false, allowMissing: true } succeeds.
const missingOk = validatePath(missing, { mustExist: false, allowMissing: true });
assert.equal(missingOk, path.resolve(missing));

// ---------------------------------------------------------------------------
// resolveExecutable — allowlist enforcement
// ---------------------------------------------------------------------------

// Unknown executable name throws SecurityError.
assert.throws(
  () => resolveExecutable("malicious"),
  SecurityError,
  "resolveExecutable should throw for unknown executable",
);

// Known name "ffmpeg" resolves without throwing (may or may not be on PATH).
const ffRes = resolveExecutable("ffmpeg");
assert.equal(typeof ffRes.command, "string");
assert.equal(typeof ffRes.resolved, "boolean");

// "ffprobe" also resolves without throwing.
const fpRes = resolveExecutable("ffprobe");
assert.equal(typeof fpRes.command, "string");

// "node" resolves without throwing.
const nodeRes = resolveExecutable("node");
assert.equal(nodeRes.resolved, true, "node should be findable on PATH in this env");

// ---------------------------------------------------------------------------
// validateCallerFilter — strict filter validation
// ---------------------------------------------------------------------------

// A clean filter passes.
assert.equal(
  validateCallerFilter("scale=-2:720"),
  "scale=-2:720",
);

// Semicolon (chain separator) is rejected in caller filters.
assert.throws(
  () => validateCallerFilter("scale=-2:720;concat=n=2"),
  SecurityError,
);

// Pipe is rejected.
assert.throws(
  () => validateCallerFilter("scale=-2:720|something"),
  SecurityError,
);

// Backtick is rejected.
assert.throws(
  () => validateCallerFilter("scale=`rm -rf /`"),
  SecurityError,
);

// '..' is rejected.
assert.throws(
  () => validateCallerFilter("file=../../etc/passwd"),
  SecurityError,
);

// ---------------------------------------------------------------------------
// validateComposedFilter — less-strict validation
// ---------------------------------------------------------------------------

// Semicolons and pipes are allowed in composed filters (legit ffmpeg syntax).
assert.equal(
  validateComposedFilter("[0:v]scale=-2:720[v0];[1:v]scale=-2:720[v1];[v0][v1]concat=n=2:v=1:a=0[vout]"),
  "[0:v]scale=-2:720[v0];[1:v]scale=-2:720[v1];[v0][v1]concat=n=2:v=1:a=0[vout]",
);

// Adelay with pipes (channel spec) is allowed.
assert.equal(
  validateComposedFilter("[0:a]adelay=500|0:all=1[v0]"),
  "[0:a]adelay=500|0:all=1[v0]",
);

// Backtick is still rejected in composed filters.
assert.throws(
  () => validateComposedFilter("[0:v]scale=`malicious`[v0]"),
  SecurityError,
);

// ---------------------------------------------------------------------------
// scrub — env var secret redaction
// ---------------------------------------------------------------------------

// A secret-looking env var value (name matches /key/i) is redacted.
process.env.FAKE_API_KEY = "sk-test-secret-value";
assert.equal(
  scrub("token=sk-test-secret-value done"),
  "token=[REDACTED:FAKE_API_KEY] done",
  "scrub should replace the secret value with a redaction marker",
);
// Clean text passes through unchanged.
assert.equal(scrub("no secrets here"), "no secrets here");
delete process.env.FAKE_API_KEY;

// ---------------------------------------------------------------------------
// cleanup
// ---------------------------------------------------------------------------

fs.rmSync(tmp, { recursive: true, force: true });

console.log("All security smoke tests passed.");
