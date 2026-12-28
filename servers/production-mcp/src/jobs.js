// jobs.js — in-memory job registry + JSONL job logging to <project>/.ygs/jobs.log

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { validatePath, summarizeValue, SecurityError } from "./security.js";

/**
 * Job statuses: running | done | cancelled | failed
 * A job record:
 * { id, tool, type, params (summary), status, createdAt, startedAt,
 *   endedAt, projectRoot, logFile, output, error, pid }
 */

/** In-memory registry: id -> job record */
const jobs = new Map();

/** Active processes / AbortControllers: id -> { child, abortController } */
const activeRuns = new Map();

export function newJobId() {
  return `job_${Date.now().toString(36)}_${randomUUID().slice(0, 8)}`;
}

/**
 * Resolve (and validate) the job log file for a project root.
 * The project root must itself pass path validation.
 * @param {string} projectRoot
 * @returns {{ dir: string, logFile: string }}
 */
export function resolveJobLog(projectRoot) {
  const root = validatePath(projectRoot, { mustExist: true });
  const dir = path.join(root, ".ygs");
  const logFile = path.join(dir, "jobs.log");
  return { dir, logFile };
}

/**
 * Append one JSONL record. Creates .ygs/ on demand. Never throws for
 * logging failures mid-job — logging problems are reported but do not
 * abort a render.
 */
function appendJsonl(logFile, record) {
  try {
    fs.mkdirSync(path.dirname(logFile), { recursive: true });
    fs.appendFileSync(logFile, JSON.stringify(record) + "\n", "utf8");
  } catch (err) {
    // Non-fatal: surface via stderr (captured by MCP host), scrubbed.
    console.error(`[jobs] log write failed: ${err?.message ?? String(err)}`);
  }
}

/**
 * Register a job and log its creation.
 * @param {object} spec { tool, type, params, projectRoot }
 * @returns {object} the job record
 */
export function createJob({ tool, type, params = {}, projectRoot }) {
  const { dir, logFile } = resolveJobLog(projectRoot);
  const now = new Date().toISOString();
  const job = {
    id: newJobId(),
    tool,
    type: type ?? tool,
    params: summarizeValue(params),
    status: "running",
    createdAt: now,
    startedAt: now,
    endedAt: null,
    projectRoot: dir ? path.dirname(dir) : null,
    logFile,
    output: null,
    error: null,
    pid: null,
  };
  jobs.set(job.id, job);
  appendJsonl(logFile, {
    id: job.id,
    tool: job.tool,
    type: job.type,
    event: "start",
    params: job.params,
    timestamp: now,
    status: job.status,
  });
  return job;
}

/**
 * Attach a spawned child + AbortController so cancel_job can kill it.
 */
export function attachRun(jobId, { child, abortController }) {
  activeRuns.set(jobId, { child, abortController });
  const job = jobs.get(jobId);
  if (job && child?.pid) {
    job.pid = child.pid;
  }
}

export function detachRun(jobId) {
  activeRuns.delete(jobId);
}

/**
 * Finish a job: log the terminal event and update the registry.
 * status must be one of done | cancelled | failed.
 */
export function finishJob(jobId, { status, output = null, error = null }) {
  const job = jobs.get(jobId);
  const now = new Date().toISOString();
  if (!job) {
    // Job may have been created in a prior server session — still log it.
    return { id: jobId, status, endedAt: now, known: false };
  }
  job.status = status;
  job.endedAt = now;
  job.output = output ? summarizeValue(output) : null;
  job.error = error ? summarizeValue(String(error)) : null;
  appendJsonl(job.logFile, {
    id: job.id,
    tool: job.tool,
    event: "end",
    status,
    timestamp: now,
    durationMs: job.startedAt ? Date.parse(now) - Date.parse(job.startedAt) : null,
    output: job.output,
    error: job.error,
  });
  return job;
}

/**
 * Cancel a running job by id: sets the abort flag and kills the spawned
 * process on the next tick. Returns the updated job or null if unknown/not
 * running.
 */
export function cancelJob(jobId) {
  const job = jobs.get(jobId);
  if (!job || job.status !== "running") return null;
  const run = activeRuns.get(jobId);
  if (run) {
    // Kill on next tick so the caller's turn completes first.
    setImmediate(() => {
      try {
        run.abortController?.abort();
        if (run.child && run.child.exitCode === null && !run.child.killed) {
          // Windows: SIGTERM is emulated via TerminateProcess by Node.
          run.child.kill("SIGTERM");
          // Escalate if it somehow survives.
          setTimeout(() => {
            try {
              if (run.child.exitCode === null && !run.child.killed) {
                run.child.kill("SIGKILL");
              }
            } catch {
              /* already exited */
            }
          }, 2000);
        }
      } catch {
        /* already exited */
      }
    });
    return { id: job.id, status: "cancelling", wasRunning: true };
  }
  // No active process attached (registered but not yet spawned) — mark
  // cancelled directly.
  finishJob(jobId, { status: "cancelled", error: "cancelled before process start" });
  return { id: job.id, status: "cancelled", wasRunning: true };
}

/** Get a job record (memory only — historical jobs live in the JSONL log). */
export function getJob(jobId) {
  return jobs.get(jobId) ?? null;
}

/** List jobs known in this session. */
export function listJobs() {
  return [...jobs.values()].map((j) => ({ ...j }));
}

/**
 * Append an ad-hoc progress line for a job (e.g. ffmpeg progress events).
 * Written to the same JSONL file with event="progress".
 */
export function logProgress(jobId, data) {
  const job = jobs.get(jobId);
  if (!job) return;
  appendJsonl(job.logFile, {
    id: job.id,
    tool: job.tool,
    event: "progress",
    timestamp: new Date().toISOString(),
    data: summarizeValue(data),
  });
}

export { SecurityError };
