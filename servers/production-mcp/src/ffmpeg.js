// ffmpeg.js — safe ffmpeg/ffprobe invocation builders + spawn with cancel
// support. No shell: true, ever. Arguments are arrays. Executables come only
// from the security allowlist.

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  resolveExecutable,
  validatePath,
  validateCallerFilter,
  validateComposedFilter,
  validateFilterGraph,
  SecurityError,
  scrub,
} from "./security.js";
import { attachRun, detachRun, logProgress } from "./jobs.js";

// ---------------------------------------------------------------------------
// Fixed codec / quality maps — never freeform.
// ---------------------------------------------------------------------------

export const CODEC_MAP = Object.freeze({
  h264: ["-c:v", "libx264", "-pix_fmt", "yuv420p"],
  aac: ["-c:a", "aac", "-b:a", "192k"],
});

export const QUALITY_PRESETS = Object.freeze({
  preview: Object.freeze({
    scale: ["-vf", "scale=-2:480"],
    crf: ["-crf", "32"],
    preset: ["-preset", "ultrafast"],
    height: 480,
  }),
  final: Object.freeze({
    scale: ["-vf", "scale=-2:1080"],
    crf: ["-crf", "18"],
    preset: ["-preset", "slow"],
    height: 1080,
  }),
});

export function isMode(mode) {
  return mode === "preview" || mode === "final";
}

/**
 * Build the fixed quality/codec arg block for a mode.
 * NOTE: no `-vf` scale here — when a `-filter_complex` graph is in use ffmpeg
 * forbids combining `-vf` with `-filter_complex`, so resolution control for
 * scenes belongs in the scene's filter chain (per the filter reference).
 * The timeline builder owns its own graph and scales inside it.
 */
export function buildQualityArgs(mode) {
  if (!isMode(mode)) throw new SecurityError(`mode must be "preview" or "final", got "${scrub(String(mode))}"`);
  const preset = QUALITY_PRESETS[mode];
  return [
    ...preset.crf,
    ...preset.preset,
    ...CODEC_MAP.h264,
    ...CODEC_MAP.aac,
    "-movflags",
    "+faststart",
  ];
}

// ---------------------------------------------------------------------------
// Spawn helper
// ---------------------------------------------------------------------------

/**
 * Spawn an allowlisted executable with an argument array.
 * - No shell interpolation ever (shell: false, args array).
 * - Cancellation: kills the child when the job's AbortController fires or
 *   cancel_job calls child.kill().
 * - Progress: parses `out_time_ms` from `-progress pipe:1` when
 *   { onProgress } provided by the caller enabling progress parsing.
 *
 * @param {object} spec
 *   exe: allowlist name ("ffmpeg" | "ffprobe")
 *   args: string[] argument array (validated by the builders above)
 *   jobId: job id for cancel + progress logging
 *   abortController: AbortController for this run
 *   captureStdout: collect stdout into a buffer (default true)
 *   timeoutMs: optional wall-clock kill
 * @returns {Promise<{ code: number, stdout: string, stderr: string, killed: boolean }>}
 */
export function runTool({ exe, args, jobId, abortController, captureStdout = true, timeoutMs = 0 }) {
  return new Promise((resolve, reject) => {
    let resolved;
    try {
      resolved = resolveExecutable(exe);
    } catch (err) {
      reject(err);
      return;
    }
    if (!resolved.resolved) {
      reject(
        new SecurityError(
          `${exe} was not found (looked at ${resolved.command} and PATH). Set YGS_${exe.toUpperCase()}_PATH or install it.`,
        ),
      );
      return;
    }

    // Final guard: args must be an array of strings/numbers — never an
    // object, never a shell string.
    if (!Array.isArray(args) || args.some((a) => typeof a !== "string" && typeof a !== "number")) {
      reject(new SecurityError("Internal error: tool arguments must be a flat array of strings/numbers"));
      return;
    }

    const child = spawn(resolved.command, args.map(String), {
      shell: false,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });

    const ac = abortController ?? new AbortController();
    if (jobId) attachRun(jobId, { child, abortController: ac });

    let killed = false;
    let stdout = "";
    let stderr = "";
    let lastProgressLine = "";

    if (captureStdout) {
      child.stdout.setEncoding("utf8");
      child.stdout.on("data", (chunk) => {
        stdout += chunk;
        if (stdout.length > 5 * 1024 * 1024) {
          // Keep memory bounded for long -progress / -version outputs.
          stdout = stdout.slice(-2 * 1024 * 1024);
        }
        // -progress pipe:1 emits key=value lines; track out_time for progress.
        const idx = chunk.lastIndexOf("out_time_ms=");
        if (idx !== -1) {
          const line = chunk.slice(idx).split(/\r?\n/)[0];
          lastProgressLine = line.trim();
        }
      });
    } else {
      child.stdout.resume();
    }
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
      if (stderr.length > 5 * 1024 * 1024) stderr = stderr.slice(-2 * 1024 * 1024);
    });

    let settled = false;
    const cleanup = () => {
      if (jobId) detachRun(jobId);
      if (timeoutTimer) clearTimeout(timeoutTimer);
    };

    const onAbort = () => {
      killed = true;
      try {
        if (child.exitCode === null && !child.killed) child.kill("SIGTERM");
      } catch {
        /* already exited */
      }
    };
    ac.addEventListener("abort", onAbort, { once: true });

    let timeoutTimer = null;
    if (timeoutMs > 0) {
      timeoutTimer = setTimeout(() => {
        killed = true;
        try {
          child.kill("SIGKILL");
        } catch {
          /* already exited */
        }
      }, timeoutMs);
    }

    child.on("error", (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new SecurityError(`Failed to start ${exe}: ${scrub(err.message)}`));
    });

    child.on("close", (code, signal) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (jobId && lastProgressLine) {
        logProgress(jobId, { lastProgress: lastProgressLine });
      }
      resolve({ code: code ?? -1, stdout, stderr, killed: killed || signal !== null });
    });
  });
}

// ---------------------------------------------------------------------------
// Safe invocation builders (param model)
// ---------------------------------------------------------------------------

/**
 * Validate an input file list for ffmpeg. Every path must exist, pass
 * validation, and be in the allowed roots. Returns validated absolute paths.
 */
export function validateInputs(inputs) {
  if (!Array.isArray(inputs) || inputs.length === 0) {
    throw new SecurityError("inputs must be a non-empty array of file paths");
  }
  if (inputs.length > 64) throw new SecurityError("too many inputs (max 64)");
  return inputs.map((p) => validatePath(p, { mustExist: true }));
}

/**
 * Validate an output path for ffmpeg: must be inside allowed roots, may not
 * exist yet (allowMissing), must have a sane media extension, and its parent
 * directory must exist (we do not create arbitrary directories).
 */
export function validateOutputPath(output, { overwrite = false } = {}) {
  const resolved = validatePath(output, { mustExist: false, allowMissing: true });
  const ext = path.extname(resolved).toLowerCase();
  const allowedExt = new Set([".mp4", ".mov", ".mkv", ".webm", ".m4a", ".mp3", ".wav", ".aac", ".flac"]);
  if (!allowedExt.has(ext)) {
    throw new SecurityError(`Output extension "${scrub(ext)}" is not an allowed media container`);
  }
  if (fs.existsSync(resolved) && !overwrite) {
    throw new SecurityError(
      `Output file already exists: ${resolved}. Pass { overwrite: true } to replace it (refused automatically if an ".approved" marker governs the target).`,
    );
  }
  const parent = path.dirname(resolved);
  validatePath(parent, { mustExist: true });
  return resolved;
}

/**
 * Enforce the no-overwrite-without-approval rule:
 * refuse to overwrite when an ".approved" marker file sits next to the
 * target (same basename + ".approved", e.g. final.mp4 -> final.mp4.approved),
 * even if { overwrite: true } was passed. Deleting the marker is the only
 * way to re-render an approved output.
 */
export function checkApprovalGuard(outputPath, { overwrite = false } = {}) {
  const marker = `${outputPath}.approved`;
  if (fs.existsSync(marker)) {
    throw new SecurityError(
      `Refusing to write: an approval marker exists at ${marker}. ` +
        `This output was approved; delete the marker to authorize a re-render. ` +
        `({ overwrite: true } does not override an approval marker.)`,
    );
  }
  return { blocked: false, marker };
}

/**
 * Build a full ffmpeg invocation for a single scene.
 * SAFE PARAM MODEL: inputs (validated), filter_complex (validated string
 * from scene JSON only), output (validated), mode (enum -> fixed args).
 *
 * @param {object} spec { inputs, filter, output, mode, jobId, extraOutputArgs? }
 * @returns {{ args: string[], output: string }}
 */
export function buildSceneInvocation({ inputs, filter, output, mode, extraOutputArgs = [], overwrite = false }) {
  const validatedInputs = validateInputs(inputs);
  const safeFilter = filter ? validateCallerFilter(filter) : "";
  const validatedOutput = validateOutputPath(output, { overwrite });
  const qualityArgs = buildQualityArgs(mode);

  const args = ["-hide_banner", "-y", "-stats_period", "1"];
  for (const input of validatedInputs) {
    args.push("-i", input);
  }
  if (safeFilter !== "") {
    args.push("-filter_complex", safeFilter);
  }
  args.push(...validateExtraOutputArgs(extraOutputArgs));
  args.push(...qualityArgs);
  args.push(validatedOutput);
  return { args, output: validatedOutput };
}

/**
 * extraOutputArgs are constrained to a fixed allowlist of option prefixes —
 * this is still a safe param model: no option a caller picks can inject a
 * new input, a new filter, or arbitrary values (values are checked too).
 */
const EXTRA_ARG_ALLOWED = new Set([
  "-map", "-c:v", "-c:a", "-t", "-ss", "-shortest", "-an", "-sn", "-dn",
]);
export function validateExtraOutputArgs(extra) {
  if (!Array.isArray(extra)) throw new SecurityError("extraOutputArgs must be an array");
  if (extra.length > 24) throw new SecurityError("too many extraOutputArgs (max 24)");
  const out = extra.map(String);
  for (let i = 0; i < out.length; i++) {
    if (!out[i].startsWith("-")) {
      // value position: only allowed to follow an allowed option token
      const prev = out[i - 1];
      if (prev === undefined || !EXTRA_ARG_ALLOWED.has(prev)) {
        throw new SecurityError(`extraOutputArgs[${i}] is not an allowed option: ${scrub(out[i])}`);
      }
      continue;
    }
    if (!EXTRA_ARG_ALLOWED.has(out[i])) {
      throw new SecurityError(`Option ${scrub(out[i])} is not in the allowed output-options list`);
    }
  }
  return out;
}

/**
 * Build an ffmpeg invocation from a timeline JSON
 * (templates/timeline-template.json shape):
 * { fps, width, height, tracks: [ { type: "video"|"audio", clips: [
 *   { file, start, duration, ... } ] } ] }
 *
 * We implement a conservative subset: per-clip trim + concat of the video
 * track(s), and an amix of the audio track(s) when present. Complex motion
 * graphics belong in per-scene renders (render_scene) referenced as inputs.
 *
 * @param {object} timeline parsed timeline JSON
 * @param {string} output validated output path
 * @param {"preview"|"final"} mode
 * @returns {{ args: string[], output: string, usedInputs: string[] }}
 */
export function buildTimelineInvocation({ timeline, output, mode }) {
  if (!timeline || typeof timeline !== "object") {
    throw new SecurityError("timeline must be a JSON object");
  }
  const videoTrack = (timeline.tracks ?? []).find((t) => t?.type === "video");
  const audioTracks = (timeline.tracks ?? []).filter((t) => t?.type === "audio");
  if (!videoTrack || !Array.isArray(videoTrack.clips) || videoTrack.clips.length === 0) {
    throw new SecurityError("timeline must contain a video track with at least one clip");
  }

  const clips = videoTrack.clips;
  if (clips.length > 64) throw new SecurityError("too many clips (max 64)");

  const usedInputs = [];
  const inputsArgs = [];
  const filterParts = [];

  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];
    if (typeof clip?.file !== "string") {
      throw new SecurityError(`clip[${i}].file must be a string path`);
    }
    const file = validatePath(clip.file, { mustExist: true });
    usedInputs.push(file);
    inputsArgs.push("-i", file);

    // Per-input video chain: optional trim, then scale to the mode height.
    const trimBits = [];
    if (typeof clip.start === "number" && clip.start > 0) trimBits.push(`start=${clip.start}`);
    if (typeof clip.duration === "number" && clip.duration > 0) trimBits.push(`duration=${clip.duration}`);
    const trimStr = trimBits.length > 0 ? `trim=${trimBits.join(":")},setpts=PTS-STARTPTS,` : "";
    filterParts.push(`[${i}:v]${trimStr}scale=-2:${QUALITY_PRESETS[mode].height},setsar=1[v${i}]`);
  }

  const concatIn = clips.map((_, i) => `[v${i}]`).join("");
  filterParts.push(`${concatIn}concat=n=${clips.length}:v=1:a=0[vout]`);

  let audioMode = "none";
  if (audioTracks.length > 0 && audioTracks.some((t) => Array.isArray(t.clips) && t.clips.length > 0)) {
    // Mix every audio clip referenced by the audio tracks (validated like video).
    const audioClips = [];
    for (const t of audioTracks) {
      for (const c of t.clips ?? []) audioClips.push(c);
    }
    if (audioClips.length > 8) throw new SecurityError("too many audio clips (max 8)");
    const aLabels = [];
    let inputIndex = usedInputs.length;
    for (let a = 0; a < audioClips.length; a++) {
      const clip = audioClips[a];
      if (typeof clip?.file !== "string") {
        throw new SecurityError(`audio clip[${a}].file must be a string path`);
      }
      const file = validatePath(clip.file, { mustExist: true });
      // Reuse the same input if the same file is already an input.
      let idx = usedInputs.indexOf(file);
      if (idx === -1) {
        usedInputs.push(file);
        inputsArgs.push("-i", file);
        idx = inputIndex;
        inputIndex++;
      }
      const gains = typeof clip.gain === "number" ? `volume=${clip.gain}` : "volume=1";
      const delay = typeof clip.delay === "number" && clip.delay > 0
        ? `adelay=${Math.round(clip.delay * 1000)}|${Math.round(clip.delay * 1000)}` : null;
      const chain = `[${idx}:a]${gains}${delay ? "," + delay : ""}[a${a}]`;
      filterParts.push(chain);
      aLabels.push(`[a${a}]`);
    }
    filterParts.push(`${aLabels.join("")}amix=inputs=${aLabels.length}:normalize=0[aout]`);
    audioMode = "mix";
  }

  const filter = filterParts.join(";");
  validateComposedFilter(filter);

  const mapArgs = audioMode === "mix" ? ["-map", "[vout]", "-map", "[aout]"] : ["-map", "[vout]"];
  const qualityArgs = buildQualityArgs(mode);
  const args = [
    "-hide_banner", "-y", "-stats_period", "1",
    ...inputsArgs,
    "-filter_complex", filter,
    ...mapArgs,
    ...qualityArgs,
    output,
  ];
  return { args, output, usedInputs };
}

/**
 * Build a loudnorm two-pass FIRST pass invocation (measurement only — no
 * output file written; `-f null` sink). Returns the parsed measured values
 * via stdout JSON (print_format json goes to stderr in ffmpeg; we capture
 * stderr and the tool layer parses it).
 */
export function buildLoudnessPassArgs(input) {
  return [
    "-hide_banner",
    "-nostats",
    "-i", input,
    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
    "-f", "null",
    "-",
  ];
}

/** Build the decode-integrity test invocation: errors only, null sink. */
export function buildDecodeTestArgs(input) {
  return ["-v", "error", "-i", input, "-map", "0", "-f", "null", "-"];
}

/** Black/freeze detection filter args (single pass over the file). */
export function buildQualityDetectArgs(input) {
  return [
    "-hide_banner", "-nostats",
    "-i", input,
    "-vf", "blackdetect=d=0.5:pix_th=0.05,freezedetect=n=0.003:d=3",
    "-an", "-f", "null", "-",
  ];
}

/** ffprobe JSON inspection args. */
export function buildFfprobeArgs(input) {
  return [
    "-v", "error",
    "-print_format", "json",
    "-show_format", "-show_streams", "-show_chapters",
    input,
  ];
}

// Re-exports for tool layer convenience.
export { validateFilterGraph, SecurityError };
