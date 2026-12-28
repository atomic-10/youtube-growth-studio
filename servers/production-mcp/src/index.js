// index.js — YouTube Growth & Production Studio: local MCP production server.
//
// Tools:
//   inspect_environment, list_available_renderers, inspect_media,
//   validate_assets, create_production_job, render_scene, render_preview,
//   render_final, inspect_render, create_audio_mix, assemble_timeline,
//   generate_subtitles, run_video_qc, export_production_report, cancel_job
//
// Security: no shell: true; fixed executable allowlist (ffmpeg/ffprobe/node);
// all paths validated against YGS_ALLOWED_ROOTS; filter graphs whitelisted
// for shell metacharacters; secrets scrubbed from logs.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import {
  getAllowedRoots,
  resolveExecutable,
  whichOnPath,
  validatePath,
  SecurityError,
  scrub,
  summarizeValue,
} from "./security.js";
import {
  buildSceneInvocation,
  buildTimelineInvocation,
  buildQualityArgs,
  buildLoudnessPassArgs,
  buildDecodeTestArgs,
  buildQualityDetectArgs,
  buildFfprobeArgs,
  runTool,
  checkApprovalGuard,
  validateOutputPath,
  isMode,
} from "./ffmpeg.js";
import {
  createJob,
  finishJob,
  getJob,
  cancelJob as cancelRun,
  resolveJobLog,
  listJobs,
} from "./jobs.js";

// ---------------------------------------------------------------------------
// Tool result helpers
// ---------------------------------------------------------------------------

function ok(data) {
  return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
}

function fail(message, details) {
  return {
    isError: true,
    content: [{ type: "text", text: JSON.stringify({ error: scrub(message), ...(details ?? {}) }, null, 2) }],
  };
}

async function runFfprobe(args, { jobId = null } = {}) {
  const ac = new AbortController();
  return runTool({ exe: "ffprobe", args, jobId, abortController: ac });
}

async function runFfmpeg(args, { jobId = null, timeoutMs = 0 } = {}) {
  const ac = new AbortController();
  const result = await runTool({ exe: "ffmpeg", args, jobId, abortController: ac, timeoutMs });
  // ffmpeg reports failures via exit code AND a final "Conversion failed" line.
  return result;
}

/** Parse ffprobe JSON output; returns { format, streams } or throws. */
function parseFfprobe(result) {
  if (result.code !== 0) {
    throw new SecurityError(`ffprobe failed: ${scrub(result.stderr.slice(-2000))}`);
  }
  const raw = result.stdout.trim();
  const first = raw.indexOf("{");
  const jsonText = first === -1 ? raw : raw.slice(first);
  try {
    return JSON.parse(jsonText);
  } catch {
    throw new SecurityError(`ffprobe output was not parseable JSON: ${scrub(jsonText.slice(0, 500))}`);
  }
}

/** Read + validate a JSON file inside the allowed roots. */
function readJsonFile(file) {
  const p = validatePath(file, { mustExist: true });
  if (path.extname(p).toLowerCase() !== ".json") {
    throw new SecurityError("JSON file path must have a .json extension");
  }
  const text = fs.readFileSync(p, "utf8");
  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    throw new SecurityError(`Invalid JSON in ${path.basename(p)}: ${scrub(err.message)}`);
  }
  return data;
}

/** Resolve the project root (the directory containing .ygs or being passed in). */
function requireProjectRoot(project) {
  return validatePath(project, { mustExist: true });
}

// ---------------------------------------------------------------------------
// Renderer detection
// ---------------------------------------------------------------------------

function detectFfmpeg() {
  const ff = resolveExecutable("ffmpeg");
  if (!ff.resolved) return { available: false, version: null, note: "ffmpeg NOT FOUND — set YGS_FFMPEG_PATH or install it" };
  return { available: true, command: ff.command };
}

async function ffmpegVersion() {
  const res = await runFfmpeg(["-version"]);
  if (res.code !== 0) return null;
  const line = res.stdout.split("\n").find((l) => l.startsWith("ffmpeg version"));
  return line ?? res.stdout.split("\n")[0] ?? null;
}

function detectBlender() {
  const found = whichOnPath("blender");
  return found !== null;
}

async function detectRemotion(projectDir) {
  // 1) node_modules/remotion next to the project
  try {
    if (projectDir) {
      const marker = path.join(projectDir, "node_modules", "remotion", "package.json");
      if (fs.existsSync(marker)) return { available: true, method: "local node_modules" };
    }
  } catch {
    /* ignore */
  }
  // 2) `npx remotion --version` would download — instead check for a global
  //    remotion install via npx dry path (cheap: npx on PATH + registry hit is
  //    too expensive; report honestly as "unknown").
  const npx = whichOnPath("npx");
  if (npx) return { available: false, method: "npx present but remotion package not found locally; run `npx remotion --version` manually to confirm" };
  return { available: false, method: "not detected" };
}

// ---------------------------------------------------------------------------
// The MCP server
// ---------------------------------------------------------------------------

/**
 * The single canonical preview output for a project. runTimeline with
 * outSuffix=null writes here; this name is what render_final checks for.
 */
const PREVIEW_OUTPUT_NAME = "preview.mp4";

function previewOutputFor(root) {
  return path.join(root, "out", PREVIEW_OUTPUT_NAME);
}

const server = new McpServer({
  name: "youtube-production-mcp",
  version: "0.1.0",
});

// ---- 1. inspect_environment ------------------------------------------------

server.tool(
  "inspect_environment",
  {
    description:
      "Report the production environment: OS, Node version, ffmpeg/ffprobe presence + versions, configured allowed roots, and which optional tools (remotion, blender) are detectable. Honest about what is NOT found.",
    inputSchema: z.object({}).optional().default({}),
  },
  async () => {
    try {
      const ff = detectFfmpeg();
      const ffprobe = resolveExecutable("ffprobe");
      let ffmpegVer = null;
      let ffprobeVer = null;
      if (ff.available) ffmpegVer = await ffmpegVersion();
      if (ffprobe.resolved) {
        const res = await runFfprobe(["-version"]);
        ffprobeVer = res.code === 0 ? (res.stdout.split("\n")[0] ?? null) : null;
      }
      const remotion = await detectRemotion();
      return ok({
        os: { platform: process.platform, release: os.release() },
        node: process.version,
        ffmpeg: { available: ff.available, ...(ff.command ? { command: ff.command } : {}), version: ffmpegVer, ...(!ff.available ? { note: ff.note } : {}) },
        ffprobe: { available: ffprobe.resolved, command: ffprobe.command, version: ffprobeVer },
        allowedRoots: getAllowedRoots(),
        optionalTools: {
          remotion: { available: remotion.available, note: remotion.method },
          blender: { available: detectBlender(), note: detectBlender() ? "found on PATH" : "NOT FOUND on PATH" },
        },
      });
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 2. list_available_renderers ------------------------------------------

server.tool(
  "list_available_renderers",
  {
    description:
      "Report which render backends are actually usable in this environment: ffmpeg (bool), remotion (bool), blender (bool), plus which render modes each supports. Never claims a renderer works if it is not detected.",
    inputSchema: z.object({ projectDir: z.string().optional() }).optional().default({}),
  },
  async ({ projectDir }) => {
    try {
      const ff = detectFfmpeg();
      const remotion = projectDir ? await detectRemotion(requireProjectRoot(projectDir)) : await detectRemotion(null);
      const blender = detectBlender();
      return ok({
        renderers: [
          {
            name: "ffmpeg",
            available: ff.available,
            modes: ff.available ? ["scene", "timeline", "preview", "final", "audio_mix", "subtitles", "qc"] : [],
            note: ff.available ? null : ff.note,
          },
          {
            name: "remotion",
            available: remotion.available,
            modes: remotion.available ? ["motion_graphics_scenes"] : [],
            note: remotion.method,
          },
          {
            name: "blender",
            available: blender,
            modes: blender ? ["3d_scenes"] : [],
            note: blender ? "found on PATH" : "NOT FOUND on PATH",
          },
        ],
      });
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 3. inspect_media -------------------------------------------------------

server.tool(
  "inspect_media",
  {
    description: "Run ffprobe on a media file (must live inside an allowed root) and return stream/format JSON: duration, codec, resolution, bitrates.",
    inputSchema: z.object({ file: z.string() }),
  },
  async ({ file }) => {
    try {
      const validated = validatePath(file, { mustExist: true });
      const res = await runFfprobe(buildFfprobeArgs(validated));
      const data = parseFfprobe(res);
      return ok({
        file: validated,
        durationSec: data.format ? Number(data.format.duration) : null,
        format: data.format ?? null,
        streams: (data.streams ?? []).map((s) => ({
          index: s.index,
          codecType: s.codec_type,
          codecName: s.codec_name,
          width: s.width ?? null,
          height: s.height ?? null,
          rFps: s.r_frame_rate ?? null,
          sampleRate: s.sample_rate ?? null,
          channels: s.channels ?? null,
          bitRate: s.bit_rate ?? null,
        })),
        raw: data,
      });
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 4. validate_assets ------------------------------------------------------

server.tool(
  "validate_assets",
  {
    description: "Validate every media file in a directory (recursively): readable, non-zero duration, stream info. Returns a per-asset status list. Non-media files are listed as skipped.",
    inputSchema: z.object({
      directory: z.string().describe("Directory containing production assets (must be inside an allowed root)"),
      recursive: z.boolean().optional().default(false),
    }),
  },
  async ({ directory, recursive }) => {
    try {
      const dir = validatePath(directory, { mustExist: true });
      if (!fs.statSync(dir).isDirectory()) throw new SecurityError("Not a directory");
      const mediaExt = new Set([".mp4", ".mov", ".mkv", ".webm", ".mp3", ".wav", ".aac", ".m4a", ".flac", ".ogv", ".avi", ".gif"]);
      const files = [];
      const walk = (d) => {
        for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, entry.name);
          if (entry.isDirectory()) {
            if (recursive) walk(full);
          } else if (mediaExt.has(path.extname(entry.name).toLowerCase())) {
            files.push(full);
          }
        }
      };
      walk(dir);
      const results = [];
      for (const file of files) {
        const item = { file, status: "unknown" };
        try {
          const stat = fs.statSync(file);
          if (stat.size === 0) {
            item.status = "FAIL";
            item.reason = "zero-byte file";
            results.push(item);
            continue;
          }
          const res = await runFfprobe(buildFfprobeArgs(file));
          if (res.code !== 0) {
            item.status = "FAIL";
            item.reason = `ffprobe error: ${scrub(res.stderr.slice(-500))}`;
          } else {
            const data = parseFfprobe(res);
            const dur = data.format ? Number(data.format.duration) : NaN;
            if (!Number.isFinite(dur) || dur <= 0) {
              item.status = "FAIL";
              item.reason = "missing or zero duration";
            } else {
              item.status = "OK";
              item.durationSec = dur;
              item.streams = (data.streams ?? []).length;
            }
          }
        } catch (err) {
          item.status = "FAIL";
          item.reason = scrub(err.message);
        }
        results.push(item);
      }
      return ok({ directory: dir, total: results.length, ok: results.filter((r) => r.status === "OK").length, results });
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 5. create_production_job ----------------------------------------------

server.tool(
  "create_production_job",
  {
    description: "Register a new production job in <project>/.ygs/jobs.log. Returns the job id, which is required by cancel_job and used by the render tools' progress logging.",
    inputSchema: z.object({
      project: z.string().describe("Project root directory (inside an allowed root)"),
      type: z.string().describe("Job type, e.g. render_scene, render_final, audio_mix, qc"),
      params: z.record(z.unknown()).optional().default({}),
    }),
  },
  async ({ project, type, params }) => {
    try {
      const job = createJob({ tool: "create_production_job", type, params, projectRoot: project });
      // A manually-created job has no process; close it as done immediately,
      // keeping the registry record for reference.
      finishJob(job.id, { status: "done" });
      return ok({ jobId: job.id, logFile: job.logFile });
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 6. render_scene ---------------------------------------------------------

const sceneInputSchema = z.object({
  project: z.string(),
  inputs: z.array(z.string()).min(1),
  filter: z.string().optional().describe("filter_complex string taken VERBATIM from the scene JSON's `filter` field (documented filter reference only). Shell metacharacters are rejected."),
  output: z.string(),
  mode: z.enum(["preview", "final"]).default("preview"),
  overwrite: z.boolean().optional().default(false),
  timeoutMs: z.number().int().positive().optional().default(0),
});

async function runScene({ project, inputs, filter, output, mode, overwrite, timeoutMs }) {
  const root = requireProjectRoot(project);
  const job = createJob({
    tool: "render_scene",
    type: "render_scene",
    params: { inputs: inputs.map((p) => path.basename(p)), output: path.basename(output), mode },
    projectRoot: root,
  });
  // Resumability: scenes are atomic — if a partial output exists from this
  // job it is simply replaced (ffmpeg -y); nothing to skip.
  try {
    const { args, output: out } = buildSceneInvocation({ inputs, filter, output, mode, overwrite });
    checkApprovalGuard(out);
    const res = await runFfmpeg(args, { jobId: job.id, timeoutMs });
    if (res.killed) {
      finishJob(job.id, { status: "cancelled", error: "process aborted" });
      return { jobId: job.id, status: "cancelled" };
    }
    if (res.code !== 0 || !fs.existsSync(out)) {
      finishJob(job.id, { status: "failed", error: scrub(res.stderr.slice(-3000)) });
      return { jobId: job.id, status: "failed", stderrTail: scrub(res.stderr.slice(-1500)) };
    }
    finishJob(job.id, { status: "done", output: out });
    const probe = parseFfprobe(await runFfprobe(buildFfprobeArgs(out)));
    return {
      jobId: job.id,
      status: "done",
      output: out,
      durationSec: probe.format ? Number(probe.format.duration) : null,
      sizeBytes: fs.statSync(out).size,
    };
  } catch (err) {
    if (getJob(job.id)?.status === "running") {
      finishJob(job.id, { status: "failed", error: scrub(err.message) });
    }
    throw err;
  }
}

server.tool(
  "render_scene",
  {
    description:
      "Render ONE scene with ffmpeg from a safe param model: validated input files, a filter_complex string (must come from the documented filter reference — shell metacharacters are rejected), and a fixed quality preset chosen by `mode` (preview: 480p crf 32 ultrafast; final: 1080p crf 18 slow). Scenes are atomic and resumable (a partial output is simply replaced).",
    inputSchema: sceneInputSchema,
  },
  async (args) => {
    try {
      const result = await runScene({ ...args, overwrite: args.overwrite ?? false, timeoutMs: args.timeoutMs ?? 0 });
    return result.status === "failed" ? { ...ok(result), isError: true } : ok(result);
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 7 + 11. render_preview / assemble_timeline --------------------------------

async function runTimeline({ project, timelineFile, mode, overwrite }) {
  const root = requireProjectRoot(project);
  const timeline = readJsonFile(validatePath(timelineFile, { mustExist: true }));
  // Deterministic output names (documented in the timeline template):
  //   preview -> <project>/out/preview.mp4
  //   final   -> <project>/out/final.mp4
  const output = mode === "preview" ? previewOutputFor(root) : path.join(root, "out", "final.mp4");

  // render_final preconditions — always enforced, no bypass:
  if (mode === "final") {
    if (!fs.existsSync(previewOutputFor(root))) {
      throw new SecurityError(
        `render_final refused: no preview render exists at ${previewOutputFor(root)}. Run render_preview first.`,
      );
    }
    const qcReport = path.join(root, ".ygs", "qc_report.json");
    if (!fs.existsSync(qcReport)) {
      throw new SecurityError(
        `render_final refused: QC report is missing at ${qcReport}. Run run_video_qc on the preview (with "project" set) first.`,
      );
    }
  }

  const job = createJob({
    tool: mode === "final" ? "render_final" : "render_preview",
    type: "timeline",
    params: { timelineFile: path.basename(timelineFile), mode, output: path.basename(output) },
    projectRoot: root,
  });
  // Ensure the output directory exists (only the documented <project>/out).
  const outDir = path.dirname(output);
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  let built;
  try {
    // Preview re-runs over their own previous preview are allowed (no
    // overwrite flag needed); final requires an explicit overwrite flag.
    const effectiveOverwrite = overwrite ?? mode === "preview";
    built = buildTimelineInvocation({ timeline, output, mode });
    // Existence check (with the effective overwrite flag), then the
    // approval-marker guard (blocks even with overwrite: true):
    validateOutputPath(output, { overwrite: effectiveOverwrite });
    checkApprovalGuard(output);
  } catch (err) {
    finishJob(job.id, { status: "failed", error: scrub(err.message) });
    throw err;
  }
  const res = await runFfmpeg(built.args, { jobId: job.id });
  if (res.killed) {
    finishJob(job.id, { status: "cancelled", error: "process aborted" });
    return { jobId: job.id, status: "cancelled" };
  }
  if (res.code !== 0 || !fs.existsSync(output)) {
    finishJob(job.id, { status: "failed", error: scrub(res.stderr.slice(-3000)) });
    return { jobId: job.id, status: "failed", stderrTail: scrub(res.stderr.slice(-1500)) };
  }
  finishJob(job.id, { status: "done", output });
  const probe = parseFfprobe(await runFfprobe(buildFfprobeArgs(output)));
  return {
    jobId: job.id,
    status: "done",
    output,
    durationSec: probe.format ? Number(probe.format.duration) : null,
    sizeBytes: fs.statSync(output).size,
  };
}

const timelineInputSchema = z.object({
  project: z.string().describe("Project root (inside an allowed root)"),
  timelineFile: z.string().describe("Timeline JSON file (templates/timeline-template.json shape): { fps, width, height, tracks: [ { type: \"video\"|\"audio\", clips: [ { file, start?, duration?, gain?, delay? } ] } ] }"),
  overwrite: z.boolean().optional().default(false).describe("Allow replacing an existing output file (still blocked by an .approved marker)"),
});

server.tool(
  "render_preview",
  {
    description:
      "Low-res PREVIEW render of a timeline JSON file (fixed preview preset: crf 32, ultrafast). The timeline is translated into an ffmpeg concat + amix filter graph via the safe param model. Writes <project>/out/preview.mp4 deterministically (re-runs replace the previous preview). This preview is a prerequisite for render_final.",
    inputSchema: timelineInputSchema,
  },
  async (args) => {
    try {
      const result = await runTimeline({ ...args, mode: "preview" });
      return result.status === "failed" ? { ...ok(result), isError: true } : ok(result);
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

server.tool(
  "assemble_timeline",
  {
    description:
      "Render a timeline JSON file with the requested mode (preview or final) — the single implementation behind render_preview and render_final. Honors the approval-marker guard for existing outputs.",
    inputSchema: timelineInputSchema.extend({
      mode: z.enum(["preview", "final"]).default("preview"),
    }),
  },
  async (args) => {
    try {
      const result = await runTimeline({ ...args, mode: args.mode ?? "preview" });
      return result.status === "failed" ? { ...ok(result), isError: true } : ok(result);
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 8. render_final ----------------------------------------------------------

server.tool(
  "render_final",
  {
    description:
      "Full-quality (1080p crf 18 slow) render of a timeline JSON to <project>/out/final.mp4. REFUSES to run unless a preview render (<project>/out/preview.mp4) exists AND a QC report is present at <project>/.ygs/qc_report.json. Also refuses to overwrite an existing output unless { overwrite: true } AND no \".approved\" marker file sits next to the target. Returns output path + duration.",
    inputSchema: timelineInputSchema,
  },
  async (args) => {
    try {
      const result = await runTimeline({ ...args, mode: "final" });
      return result.status === "failed" ? { ...ok(result), isError: true } : ok(result);
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 9. inspect_render --------------------------------------------------------

server.tool(
  "inspect_render",
  {
    description: "Post-render check on a file: ffprobe stream summary + full decode integrity test (ffmpeg -v error -i <file> -f null -). Reports decode errors found and stream details.",
    inputSchema: z.object({ file: z.string() }),
  },
  async ({ file }) => {
    try {
      const validated = validatePath(file, { mustExist: true });
      const probe = parseFfprobe(await runFfprobe(buildFfprobeArgs(validated)));
      const decode = await runFfmpeg(buildDecodeTestArgs(validated));
      const errors = decode.stderr
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && /error|invalid|corrupt|could not/i.test(l))
        .map(scrub);
      return ok({
        file: validated,
        durationSec: probe.format ? Number(probe.format.duration) : null,
        streams: (probe.streams ?? []).map((s) => ({
          codec: s.codec_name,
          type: s.codec_type,
          width: s.width ?? null,
          height: s.height ?? null,
          bitRate: s.bit_rate ?? null,
        })),
        decodeClean: decode.code === 0 && errors.length === 0,
        decodeErrors: errors.slice(0, 50),
        totalDecodeErrorLines: errors.length,
      });
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 10. create_audio_mix ------------------------------------------------------

const mixSpecSchema = z.object({
  project: z.string(),
  spec: z.object({
    tracks: z
      .array(
        z.object({
          file: z.string(),
          gain: z.number().min(0).max(10).optional().default(1),
          pan: z.number().min(-1).max(1).optional(),
          delayMs: z.number().int().min(0).optional(),
        }),
      )
      .min(1)
      .max(16),
    output: z.string().describe("Output audio file path (inside an allowed root)"),
  }),
  overwrite: z.boolean().optional().default(false),
});

server.tool(
  "create_audio_mix",
  {
    description:
      "Build an audio mix from a spec: each track gets volume (gain), optional pan (pan filter) and optional delay (adelay), mixed via amix. Same safe param model as renders — no shell interpolation.",
    inputSchema: mixSpecSchema,
  },
  async ({ project, spec, overwrite }) => {
    try {
      const root = requireProjectRoot(project);
      const job = createJob({
        tool: "create_audio_mix",
        type: "audio_mix",
        params: { tracks: spec.tracks.length, output: path.basename(spec.output) },
        projectRoot: root,
      });
      const inputs = spec.tracks.map((t) => validatePath(t.file, { mustExist: true }));
      const output = validateOutputPath(spec.output, { overwrite: overwrite ?? false });
      checkApprovalGuard(output);

      const args = ["-hide_banner", "-y", "-stats_period", "1"];
      for (const input of inputs) args.push("-i", input);

      // Each track: [i:a]volume=..[,pan=..][,adelay=..][a_i]
      const labels = [];
      const parts = spec.tracks.map((t, i) => {
        const bits = [`[${i}:a]`, `volume=${t.gain ?? 1}`];
        if (typeof t.pan === "number" && t.pan !== 0) {
          const L = ((1 + t.pan) / 2).toFixed(3);
          const R = ((1 - t.pan) / 2).toFixed(3);
          bits.push(`pan=stereo|fl=${L}*c0+${L}*c1|fr=${R}*c0+${R}*c1`);
        }
        if (t.delayMs) bits.push(`adelay=${t.delayMs}:all=1`);
        bits.push(`[m${i}]`);
        labels.push(`[m${i}]`);
        return bits.join(",");
      });
      // Single-track helper: same chain as above, ending in a labeled [mix].
      const singleTrackFilter = (t) => {
        const bits = [];
        if (t.gain !== undefined) bits.push(`volume=${t.gain}`);
        if (typeof t.pan === "number" && t.pan !== 0) {
          const L = ((1 + t.pan) / 2).toFixed(3);
          const R = ((1 - t.pan) / 2).toFixed(3);
          bits.push(`pan=stereo|fl=${L}*c0+${L}*c1|fr=${R}*c0+${R}*c1`);
        }
        if (t.delayMs) bits.push(`adelay=${t.delayMs}:all=1`);
        bits.push("alimiter=limit=0.95");
        return `[0:a]${bits.join(",")}[mix]`;
      };
      let mix;
      let map;
      if (spec.tracks.length > 1) {
        mix = `${parts.join(";")};${labels.join("")}amix=inputs=${labels.length}:normalize=0,alimiter=limit=0.95[mix]`;
        map = ["-map", "[mix]"];
      } else {
        mix = singleTrackFilter(spec.tracks[0]);
        map = ["-map", "[mix]"];
      }
      // Defense in depth: we composed this from numbers only, but run it
      // through the same guard as timeline filters.
      validateComposedFilter(mix);
      args.push("-filter_complex", mix, ...map, "-c:a", "aac", "-b:a", "192k", output);

      const res = await runFfmpeg(args, { jobId: job.id });
      if (res.killed) {
        finishJob(job.id, { status: "cancelled", error: "process aborted" });
        return { jobId: job.id, status: "cancelled" };
      }
      if (res.code !== 0 || !fs.existsSync(output)) {
        finishJob(job.id, { status: "failed", error: scrub(res.stderr.slice(-3000)) });
        return { jobId: job.id, status: "failed", stderrTail: scrub(res.stderr.slice(-1500)) };
      }
      finishJob(job.id, { status: "done", output });
      return { jobId: job.id, status: "done", output, sizeBytes: fs.statSync(output).size };
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 12. generate_subtitles ----------------------------------------------------

server.tool(
  "generate_subtitles",
  {
    description:
      "Take an SRT or VTT file in the project and either hardcode-burn it into a rendered video (mode=burn, requires `video` input) or produce a sidecar copy (mode=sidecar). This tool NEVER translates subtitles — translation is out of scope; feed it already-localized SRT/VTT content.",
    inputSchema: z.object({
      project: z.string(),
      subtitles: z.string().describe("SRT or VTT file inside an allowed root"),
      mode: z.enum(["sidecar", "burn"]).default("sidecar"),
      video: z.string().optional().describe("Required when mode=burn: the video file to burn captions into"),
      output: z.string().optional().describe("Output path (sidecar copy or burned video)"),
      overwrite: z.boolean().optional().default(false),
    }),
  },
  async ({ project, subtitles, mode, video, output, overwrite }) => {
    try {
      const root = requireProjectRoot(project);
      const sub = validatePath(subtitles, { mustExist: true });
      const ext = path.extname(sub).toLowerCase();
      if (ext !== ".srt" && ext !== ".vtt") throw new SecurityError("Subtitles must be a .srt or .vtt file");
      // Basic structural validation: non-empty, has at least one cue marker.
      const text = fs.readFileSync(sub, "utf8");
      const hasCues = /(\d{1,2}:\d{2}(?::\d{2})?)/.test(text) && text.trim().length > 0;
      if (!hasCues) throw new SecurityError("Subtitle file appears to have no cues (empty or unparseable format)");

      if (mode === "sidecar") {
        const out = output ? validateOutputPath(output, { overwrite: overwrite ?? false }) : path.join(root, "out", path.basename(sub));
        const dir = path.dirname(out);
        fs.mkdirSync(dir, { recursive: true });
        fs.copyFileSync(sub, out);
        return { mode: "sidecar", source: sub, output: out, cuesDetected: true };
      }

      // burn
      const videoPath = video ? validatePath(video, { mustExist: true }) : null;
      if (!videoPath) throw new SecurityError("mode=burn requires the `video` input");
      const out = output ? validateOutputPath(output, { overwrite: overwrite ?? false }) : path.join(root, "out", `${path.basename(videoPath, path.extname(videoPath))}_subtitled.mp4`);
      checkApprovalGuard(out, { overwrite: overwrite ?? false });
      const job = createJob({
        tool: "generate_subtitles",
        type: "subtitles_burn",
        params: { subtitles: path.basename(sub), video: path.basename(videoPath), output: path.basename(out) },
        projectRoot: root,
      });
      const args = [
        "-hide_banner", "-y", "-stats_period", "1",
        "-i", videoPath,
        // subtitles= requires the file to be CRLF-clean on Windows; use the
        // `subtitles=` filter which decodes the text itself (no shell quoting
        // of the filter name because paths are validated already; colons in
        // Windows paths are escaped by ffmpeg's filter parser via a backslash —
        // we feed the RAW path and rely on ffmpeg's escape: on Windows we must
        // escape ':' inside filter arguments with '\' and '\' itself with '\\'.
        "-vf", `subtitles=${escapeFilterPath(sub)}:force_style='Fontsize=24'`,
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "copy",
        out,
      ];
      const res = await runFfmpeg(args, { jobId: job.id });
      if (res.killed) {
        finishJob(job.id, { status: "cancelled", error: "process aborted" });
        return { jobId: job.id, status: "cancelled" };
      }
      if (res.code !== 0 || !fs.existsSync(out)) {
        finishJob(job.id, { status: "failed", error: scrub(res.stderr.slice(-3000)) });
        return { jobId: job.id, status: "failed", stderrTail: scrub(res.stderr.slice(-1500)) };
      }
      finishJob(job.id, { status: "done", output: out });
      return { jobId: job.id, status: "done", mode: "burn", output: out };
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

/** Escape a filesystem path for use inside an ffmpeg filter argument (Windows colons/backslashes). */
function escapeFilterPath(p) {
  // Inside filter_complex args: backslash and colon and quote and comma and
  // semicolon need escaping; in Windows absolute paths the drive colon and
  // backslashes are the usual offenders.
  return p
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/,/g, "\\,");
}

// ---- 13. run_video_qc -----------------------------------------------------------

server.tool(
  "run_video_qc",
  {
    description:
      "Full technical QC battery on a rendered file: ffprobe stream checks, decode integrity test, two-pass loudnorm measurement (first pass), black-frame detection (blackdetect) and freeze detection (freezedetect). Returns a structured PASS/WARNING/FAIL per check. Optionally writes the result to <project>/.ygs/qc_report.json (required for render_final preconditions).",
    inputSchema: z.object({
      file: z.string(),
      project: z.string().optional().describe("If given, the QC report is written to <project>/.ygs/qc_report.json"),
    }),
  },
  async ({ file, project }) => {
    try {
      const validated = validatePath(file, { mustExist: true });
      const job = createJob({
        tool: "run_video_qc",
        type: "qc",
        params: { file: path.basename(file) },
        projectRoot: project ?? path.dirname(validated),
      });
      const checks = [];

      // 1) streams + container
      const probe = parseFfprobe(await runFfprobe(buildFfprobeArgs(validated)));
      const videoStreams = (probe.streams ?? []).filter((s) => s.codec_type === "video");
      const audioStreams = (probe.streams ?? []).filter((s) => s.codec_type === "audio");
      checks.push({
        check: "container",
        status: probe.format && probe.format.format_name ? "PASS" : "FAIL",
        detail: probe.format?.format_name ?? "no format info",
      });
      checks.push({
        check: "video_stream",
        status: videoStreams.length > 0 ? "PASS" : "FAIL",
        detail: videoStreams.map((s) => `${s.codec_name} ${s.width}x${s.height}`).join(", ") || "none",
      });
      checks.push({
        check: "audio_stream",
        status: audioStreams.length > 0 ? "PASS" : "WARNING",
        detail: audioStreams.length > 0 ? audioStreams.map((s) => `${s.codec_name} ${s.sample_rate}Hz`).join(", ") : "no audio track",
      });
      const dur = probe.format ? Number(probe.format.duration) : NaN;
      checks.push({
        check: "duration",
        status: Number.isFinite(dur) && dur > 1 ? "PASS" : dur > 0 ? "WARNING" : "FAIL",
        detail: Number.isFinite(dur) ? `${dur.toFixed(2)}s` : "unknown",
      });
      // 2) decode integrity
      const decode = await runFfmpeg(buildDecodeTestArgs(validated));
      const decodeErrors = decode.stderr.split(/\r?\n/).filter((l) => /error|invalid|corrupt/i.test(l) && l.trim()).map(scrub);
      checks.push({
        check: "decode_integrity",
        status: decode.code === 0 && decodeErrors.length === 0 ? "PASS" : decode.code === 0 ? "WARNING" : "FAIL",
        detail: decodeErrors.length === 0 ? "clean decode" : `${decodeErrors.length} error lines: ${decodeErrors.slice(0, 3).join(" | ")}`,
      });
      // 3) loudness (two-pass first pass — measurement only)
      let loudness = null;
      try {
        const loud = await runFfmpeg(buildLoudnessPassArgs(validated));
        const jsonMatch = loud.stderr.match(/\{[\s\S]*"i"[: ][\s\S]*?\}/);
        if (jsonMatch) {
          loudness = JSON.parse(jsonMatch[0]);
          const inputI = Number(loudness.input_i);
          const dist = Math.abs(inputI - -14);
          const status = dist <= 1 ? "PASS" : dist <= 2 ? "WARNING" : "FAIL";
          checks.push({
            check: "loudness",
            status,
            detail: `measured integrated LUFS ${inputI?.toFixed?.(1) ?? "n/a"} (target -14, PASS ±1 / WARN ±2)`
          });
        } else {
          checks.push({ check: "loudness", status: "WARNING", detail: "could not parse loudnorm JSON output" });
        }
      } catch {
        checks.push({ check: "loudness", status: "WARNING", detail: "loudness measurement unavailable" });
      }
      // 4) black + freeze detection
      const detect = await runFfmpeg(buildQualityDetectArgs(validated));
      const stderrAll = detect.stderr;
      const blacks = stderrAll.match(/blackdetect:.*?black_start=([\d.]+)\s+black_end=([\d.]+)\s+black_duration=([\d.]+)/g) ?? [];
      const freezes = stderrAll.match(/freezedetect:.*?freeze_start=([\d.]+)/g) ?? [];
      const blackTime = blacks.reduce((acc, m) => acc + (parseFloat(m.split("black_duration=")[1]) || 0), 0);
      const durSec = Number.isFinite(dur) ? dur : 0;
      checks.push({
        check: "black_frames",
        status: blackTime === 0 ? "PASS" : blackTime / Math.max(durSec, 1) > 0.25 ? "FAIL" : "WARNING",
        detail: blacks.length === 0 ? "no black runs" : `${blacks.length} black run(s), ${blackTime.toFixed(2)}s total`,
      });
      checks.push({
        check: "freeze_frames",
        status: freezes.length === 0 ? "PASS" : "WARNING",
        detail: freezes.length === 0 ? "no freezes detected" : `${freezes.length} freeze segment(s)`,
      });

      const overall = checks.some((c) => c.status === "FAIL")
        ? "FAIL"
        : checks.some((c) => c.status === "WARNING")
          ? "PASS_WITH_WARNINGS"
          : "PASS";

      const report = {
        file: validated,
        timestamp: new Date().toISOString(),
        overall,
        checks,
        loudness,
      };

      // Persist the report if a project was given (this file unblocks render_final).
      if (project) {
        const { logFile } = resolveJobLog(project);
        const qcPath = path.join(path.dirname(logFile), "qc_report.json");
        fs.mkdirSync(path.dirname(qcPath), { recursive: true });
        fs.writeFileSync(qcPath, JSON.stringify(report, null, 2), "utf8");
        report.reportPath = qcPath;
      }
      finishJob(job.id, { status: "done", output: report });
      return ok(report);
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 14. export_production_report ----------------------------------------------

server.tool(
  "export_production_report",
  {
    description: "Read <project>/.ygs/jobs.log and produce a markdown production report of every job: id, tool, status, start/end times, outputs. Writes to <project>/.ygs/production_report.md and returns its path.",
    inputSchema: z.object({
      project: z.string(),
      out: z.string().optional().describe("Optional output path for the report (default <project>/.ygs/production_report.md, inside an allowed root)"),
    }),
  },
  async ({ project, out }) => {
    try {
      const root = requireProjectRoot(project);
      const { dir, logFile } = resolveJobLog(root);
      const target = out
        ? validateOutputPath(out, { overwrite: true })
        : path.join(dir, "production_report.md");
      validatePath(target, { mustExist: false });
      if (!fs.existsSync(logFile)) {
        return ok({ report: null, note: "No job log exists yet at " + logFile });
      }
      const lines = fs.readFileSync(logFile, "utf8").split("\n").filter(Boolean);
      const events = lines.map((l) => {
        try {
          return JSON.parse(l);
        } catch {
          return null;
        }
      }).filter(Boolean);

      // Group by job id, in start order.
      const byJob = new Map();
      for (const ev of events) {
        if (!byJob.has(ev.id)) byJob.set(ev.id, []);
        byJob.get(ev.id).push(ev);
      }
      const md = [];
      md.push("# Production Report");
      md.push("");
      md.push(`Project: \`${root}\``);
      md.push(`Generated: ${new Date().toISOString()}`);
      md.push(`Jobs: ${byJob.size}`);
      md.push("");
      md.push("| Job ID | Tool | Status | Started | Ended | Duration (ms) | Output |");
      md.push("| ------ | ---- | ------ | ------- | ----- | ------------- | ------ |");
      for (const [id, evs] of byJob) {
        const start = evs.find((e) => e.event === "start");
        const end = [...evs].reverse().find((e) => e.event === "end");
        const dur = end?.durationMs ?? null;
        md.push(
          `| \`${id}\` | ${start?.tool ?? "?"} | ${end?.status ?? "running"} | ${start?.timestamp ?? "?"} | ${end?.timestamp ?? "—"} | ${dur ?? "—"} | ${summarizeValue(end?.output ?? null) ?? ""} |`,
        );
      }
      const withErrors = [...byJob].filter(([id]) => byJob.get(id).some((e) => e.event === "end" && e.status === "failed"));
      if (withErrors.length > 0) {
        md.push("");
        md.push("## Failed jobs");
        for (const [id, evs] of withErrors) {
          const end = evs.find((e) => e.event === "end");
          md.push(`- \`${id}\`: ${end?.tool ?? "?"} — ${scrub(end?.error ?? "unknown error")}`);
        }
      }
      const markdown = md.join("\n") + "\n";
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, markdown, "utf8");
      return ok({ path: target, jobs: byJob.size, failed: withErrors.length });
    } catch (err) {
      return fail(err.message, { name: err.name });
    }
  },
);

// ---- 15. cancel_job --------------------------------------------------------------

server.tool(
  "cancel_job",
  {
    description: "Cancel a running job by id: sets the abort flag and kills the spawned ffmpeg process (SIGTERM, escalating to SIGKILL after 2s). The job is logged as cancelled.",
    inputSchema: z.object({ jobId: z.string() }),
  },
  async ({ jobId }) => {
    const result = cancelRun(jobId);
    if (!result) {
      const job = getJob(jobId);
      return fail(`Job "${jobId}" is not a running job in this session (status: ${job?.status ?? "unknown"}). Historical jobs live in <project>/.ygs/jobs.log.`);
    }
    return ok({ jobId, ...result, note: "cancellation takes effect on the next tick; the spawned process is killed asynchronously" });
  },
);

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

const transport = new StdioServerTransport();
await server.connect(transport);
// Deliberate: this server keeps no secrets — credentials (if a tool ever
// needs one, e.g. an upload step) come from environment variables ONLY and
// are never echoed into logs (see scrub()).
console.error("[youtube-production-mcp] ready on stdio");
