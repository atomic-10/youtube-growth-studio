// security.js — path validation, command allowlist, env scrubbing.
// Everything here is exported so test/smoke.mjs can exercise it directly.

import fs from "node:fs";
import path from "node:path";

/**
 * SecurityError — thrown for any security-relevant validation failure.
 * Callers should surface these as tool errors (never as raw stack traces
 * with environment contents).
 */
export class SecurityError extends Error {
  constructor(message) {
    super(message);
    this.name = "SecurityError";
  }
}

// ---------------------------------------------------------------------------
// Allowed roots
// ---------------------------------------------------------------------------

let allowedRootsCache = null;

/**
 * Parse YGS_ALLOWED_ROOTS (semicolon-separated absolute paths).
 * Results are cached after first call; call resetAllowedRootsCache() in tests.
 * @returns {string[]} resolved absolute root paths
 */
export function getAllowedRoots() {
  if (allowedRootsCache) return allowedRootsCache;
  const raw = process.env.YGS_ALLOWED_ROOTS || "";
  const roots = raw
    .split(";")
    .map((r) => r.trim())
    .filter((r) => r.length > 0)
    .map((r) => {
      const resolved = path.resolve(r);
      if (!path.isAbsolute(resolved)) {
        throw new SecurityError(`YGS_ALLOWED_ROOTS entry is not absolute: ${scrub(String(r))}`);
      }
      return resolved;
    });
  allowedRootsCache = roots;
  return roots;
}

export function resetAllowedRootsCache() {
  allowedRootsCache = null;
}

// ---------------------------------------------------------------------------
// Path validation
// ---------------------------------------------------------------------------

/**
 * True if `p` equals or is inside `root` (path-lexical check, case-insensitive
 * on Windows where path.sep handling makes prefix comparison safe).
 */
function isInsideRoot(p, root) {
  const rel = path.relative(root, p);
  if (rel === "") return true; // the root itself
  if (rel.startsWith("..") || path.isAbsolute(rel)) return false;
  return true;
}

/**
 * Lexical containment check used before any filesystem access.
 * Rejects explicit ".." segments and anything that does not resolve under
 * one of the allowed roots.
 */
export function isPathAllowed(p) {
  if (typeof p !== "string" || p.length === 0) return false;
  // Explicit traversal marker — reject before resolution for defense in depth.
  if (p.split(/[\\/]/).includes("..")) return false;
  let resolved;
  try {
    resolved = path.resolve(p);
  } catch {
    return false;
  }
  if (!path.isAbsolute(resolved)) return false;
  const roots = getAllowedRoots();
  if (roots.length === 0) return false;
  return roots.some((root) => isInsideRoot(resolved, root));
}

/**
 * Validate a path for filesystem use:
 *  - lexical checks (.., containment in allowed roots)
 *  - realpath check so symlinked directories cannot escape the roots
 *    (the nearest existing ancestor is realpath'd; for not-yet-created
 *    outputs that ancestor is the parent directory).
 *
 * @param {string} p candidate path
 * @param {{ mustExist?: boolean, allowMissing?: boolean }} opts
 *   Default: path MUST exist (mustExist=true).
 *   To accept a not-yet-created path (render outputs), pass
 *   { mustExist: false, allowMissing: true }.
 * @returns {string} the resolved absolute path
 * @throws {SecurityError} on any violation
 */
export function validatePath(p, opts = {}) {
  const { mustExist = true, allowMissing = false } = opts;
  if (typeof p !== "string" || p.trim() === "") {
    throw new SecurityError("Path must be a non-empty string");
  }
  if (p.split(/[\\/]/).includes("..")) {
    throw new SecurityError("Path traversal ('..') is not permitted");
  }
  const resolved = path.resolve(p);
  if (!path.isAbsolute(resolved)) {
    throw new SecurityError("Path must be absolute");
  }
  if (!isPathAllowed(resolved)) {
    throw new SecurityError("Path is outside the allowed production roots (YGS_ALLOWED_ROOTS)");
  }

  // Symlink-escape detection: realpath whatever part of the path exists and
  // re-check containment on the real location.
  let realCheck = resolved;
  let probe = resolved;
  while (probe.length > 3) {
    // loop until we hit a drive root like "C:\"
    if (fs.existsSync(probe)) {
      try {
        realCheck = fs.realpathSync(probe);
      } catch {
        throw new SecurityError(`Cannot resolve real path of ${probe}`);
      }
      break;
    }
    const parent = path.dirname(probe);
    if (parent === probe) break;
    probe = parent;
  }
  if (realCheck !== resolved && !isPathAllowed(realCheck)) {
    throw new SecurityError("Path resolves (via symlink) outside the allowed production roots");
  }

  const exists = fs.existsSync(resolved);
  if (!exists && !(mustExist === false && allowMissing)) {
    throw new SecurityError(`Path does not exist: ${resolved}`);
  }
  return resolved;
}

// ---------------------------------------------------------------------------
// Command allowlist
// ---------------------------------------------------------------------------

/**
 * The ONLY external executables this server may ever spawn. Values are
 * resolved lazily from env vars with PATH fallbacks; `resolveExecutable`
 * validates each one actually exists before any spawn happens.
 */
export const EXECUTABLE_ALLOWLIST = Object.freeze({
  ffmpeg: {
    envVar: "YGS_FFMPEG_PATH",
    defaultName: "ffmpeg",
  },
  ffprobe: {
    envVar: "YGS_FFPROBE_PATH",
    defaultName: "ffprobe",
  },
  node: {
    envVar: "YGS_NODE_PATH",
    defaultName: "node", // only used for optional Remotion rendering
  },
});

/**
 * Look up a named executable from the allowlist. Never executes anything —
 * only resolves and stat-checks the binary path.
 * @param {keyof typeof EXECUTABLE_ALLOWLIST} name
 * @returns {{ command: string, resolved: boolean }} resolved binary path
 * @throws {SecurityError} if the name is not in the allowlist
 */
export function resolveExecutable(name) {
  const entry = EXECUTABLE_ALLOWLIST[name];
  if (!entry) {
    throw new SecurityError(
      `Executable "${scrub(String(name))}" is not in the command allowlist. Allowed: ${Object.keys(EXECUTABLE_ALLOWLIST).join(", ")}`,
    );
  }
  const fromEnv = process.env[entry.envVar];
  const candidate = fromEnv && fromEnv.trim() !== "" ? fromEnv.trim() : entry.defaultName;
  if (path.isAbsolute(candidate) || candidate.includes("\\") || candidate.includes("/")) {
    // Explicit filesystem path — verify it exists.
    if (!fs.existsSync(candidate)) {
      return { command: candidate, resolved: false };
    }
    return { command: candidate, resolved: true };
  }
  // Bare name (e.g. "ffmpeg") — trust PATH lookup at spawn time, but report
  // honestly whether we can find it now on PATH.
  const found = whichOnPath(candidate);
  return { command: candidate, resolved: found !== null };
}

/**
 * Minimal PATH search (no child_process where/where.exe dependency).
 * @returns {string|null} full path or null
 */
export function whichOnPath(name) {
  const dirs = (process.env.PATH || "").split(path.delimiter).filter(Boolean);
  const exts = process.platform === "win32"
    ? (process.env.PATHEXT || ".COM;.EXE;.BAT;.CMD").split(";")
    : [""];
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, name + ext.toLowerCase());
      try {
        if (fs.existsSync(candidate)) return candidate;
      } catch {
        // ignore unreadable PATH entries
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Filter-graph / ffmpeg argument sanitization
// ---------------------------------------------------------------------------

/**
 * Caller-supplied filter strings (render_scene.filter) may only be a SINGLE
 * filter chain: no shell metacharacters and no semicolons (which would let a
 * caller smuggle in extra filter chains or outputs).
 */
export const CALLER_FILTER_FORBIDDEN = /[&|;`$()<>!\r\n\0]/;

/**
 * Internally composed filter graphs (timeline, audio mix, subtitles) use ';'
 * to join chains and '|' for per-channel specs (pan, adelay). They are built
 * only from numbers + validated components, so the guard rejects the truly
 * dangerous shell tokens only — NOT ';', '|', '[', ']', '=', ',', which are
 * legitimate ffmpeg filter syntax.
 */
export const COMPOSED_FILTER_FORBIDDEN = /[&`$()<>\r\n\0]/;

/**
 * Validate a caller-supplied filter string (strict).
 * @param {string} filter
 * @throws {SecurityError}
 */
export function validateCallerFilter(filter) {
  if (typeof filter !== "string") {
    throw new SecurityError("filter must be a string");
  }
  if (filter.includes("..")) {
    throw new SecurityError("filter must not contain '..'");
  }
  const m = filter.match(CALLER_FILTER_FORBIDDEN);
  if (m) {
    throw new SecurityError(
      `filter contains forbidden character ${JSON.stringify(m[0])} — caller filters must be a single chain with no shell metacharacters or semicolons`,
    );
  }
  if (filter.length > 20000) {
    throw new SecurityError("filter exceeds maximum length (20000 chars)");
  }
  return filter;
}

/**
 * Defense-in-depth guard over a filter string this module composed itself.
 * @param {string} filter
 * @throws {SecurityError}
 */
export function validateComposedFilter(filter) {
  if (typeof filter !== "string") {
    throw new SecurityError("composed filter must be a string");
  }
  const m = filter.match(COMPOSED_FILTER_FORBIDDEN);
  if (m) {
    throw new SecurityError(
      `composed filter polluted with character ${JSON.stringify(m[0])} — refusing to spawn`,
    );
  }
  return filter;
}

// Backwards-compatible alias (strict form) used by the scene renderer.
export const validateFilterGraph = validateCallerFilter;

// ---------------------------------------------------------------------------
// Env scrubbing for logs / errors
// ---------------------------------------------------------------------------

/** Env var name fragments considered secret-bearing. */
const SECRET_ENV_PATTERNS = [
  /key/i, /secret/i, /token/i, /password/i, /passwd/i, /credential/i,
  /auth/i, /cookie/i, /session/i, /api[-_]?pwd/i, /private/i,
];

const SECRET_ENV_NAMES = new Set([
  "YGS_ALLOWED_ROOTS", // not a secret, but never useful in an error
]);

/**
 * Scrub any environment-variable assignments (KEY=value) out of a string
 * destined for logs or error messages.
 * @param {string} text
 * @returns {string}
 */
export function scrub(text) {
  if (typeof text !== "string") text = String(text ?? "");
  let out = text;
  // Scrub KEY=value pairs for any env var whose name looks sensitive.
  for (const [name, value] of Object.entries(process.env)) {
    if (!value) continue;
    const isSecret =
      SECRET_ENV_NAMES.has(name) || SECRET_ENV_PATTERNS.some((re) => re.test(name));
    if (!isSecret) continue;
    // Escape regex-special chars in the value for literal replacement.
    const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(escaped, "g");
    out = out.replace(re, `[REDACTED:${name}]`);
    // Also scrub bare-value occurrences shorter forms... keep it simple: the
    // exact value match above covers KEY=value and quoted cases.
  }
  return out;
}

/**
 * Redact a path down to its basename for logs — full paths can leak
 * usernames/directory structure that is not needed in summaries.
 * Used for job-log "args summary" entries only; job logs are local.
 */
export function summarizeValue(value) {
  if (typeof value === "string") {
    if (/[\\/]/.test(value)) return `[path:${path.basename(value)}]`;
    if (value.length > 120) return value.slice(0, 117) + "...";
    return value;
  }
  if (Array.isArray(value)) return value.map(summarizeValue);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = summarizeValue(v);
    return out;
  }
  return value;
}
