#!/usr/bin/env node
/**
 * Performance Benchmarks for YouTube Growth & Production Studio
 *
 * Measures and tracks performance of key operations:
 * - FFmpeg filtergraph rendering
 * - MCP server tool latency
 * - Agent invocation time
 * - Schema validation speed
 * - Video QC pipeline throughput
 *
 * Run with: node scripts/benchmarks.mjs [--iterations=10] [--output=benchmarks.json]
 */

import { performance } from "perf_hooks";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT_URL = `file://${REPO_ROOT.replace(/\\/g, "/")}`;

function toFileUrl(p) {
  return `file://${path.resolve(REPO_ROOT, p).replace(/\\/g, "/")}`;
}

const DEFAULT_ITERATIONS = 10;
const WARMUP_ITERATIONS = 3;

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {};
  for (const arg of args) {
    if (arg.startsWith("--")) {
      const [key, value] = arg.slice(2).split("=");
      options[key] = value || "true";
    }
  }
  return {
    iterations: parseInt(options.iterations || String(DEFAULT_ITERATIONS), 10),
    output: options.output || "benchmarks.json",
    filter: options.filter,
    verbose: options.verbose === "true",
  };
}

function getEnvironment() {
  const mem = process.memoryUsage();
  return {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    cpus: os.cpus().length,
    memory: `${Math.round(mem.heapTotal / 1024 / 1024)}MB heap / ${Math.round(os.totalmem() / 1024 / 1024 / 1024)}GB total`,
  };
}

function percentile(sorted, p) {
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, idx)];
}

function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  return {
    min: sorted[0],
    max: sorted[sorted.length - 1],
    mean: Math.round(mean * 100) / 100,
    median: sorted[Math.floor(sorted.length / 2)],
    p95: percentile(sorted, 95),
    p99: percentile(sorted, 99),
    stdDev: Math.round(Math.sqrt(variance) * 100) / 100,
  };
}

async function runCommand(cmd, cwd = REPO_ROOT) {
  const start = performance.now();
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, {
      shell: true,
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    proc.stdout?.on("data", (d) => (stdout += d.toString()));
    proc.stderr?.on("data", (d) => (stderr += d.toString()));
    proc.on("close", (code) => {
      const duration = performance.now() - start;
      if (code === 0) {
        resolve({ stdout, stderr, duration });
      } else {
        reject(new Error(`Command failed (${code}): ${cmd}\n${stderr}`));
      }
    });
    proc.on("error", (err) => reject(err));
  });
}

async function benchmark(
  name,
  category,
  fn,
  iterations,
  unit = "ms",
  metadata = undefined
) {
  const times = [];

  // Warmup
  for (let i = 0; i < WARMUP_ITERATIONS; i++) {
    try {
      await fn();
    } catch {}
  }

  // Actual runs
  for (let i = 0; i < iterations; i++) {
    try {
      const duration = await fn();
      times.push(duration);
    } catch (err) {
      console.warn(
        `  ⚠️  Iteration ${i + 1} failed: ${err instanceof Error ? err.message : err}`
      );
    }
  }

  if (times.length === 0) {
    throw new Error(`All iterations failed for ${name}`);
  }

  const s = stats(times);
  return {
    name,
    category,
    iterations: times.length,
    unit,
    ...s,
    timestamp: new Date().toISOString(),
    metadata,
  };
}

async function runFFmpegBenchmarks(iterations) {
  console.log("\n🎬 FFmpeg Rendering Benchmarks");
  const results = [];

  // Simple filtergraph benchmark
  results.push(
    await benchmark(
      "ffmpeg-simple-filtergraph",
      "ffmpeg",
      async () => {
        const start = performance.now();
        await runCommand(
          'ffmpeg -y -f lavfi -i "color=c=red:size=1920x1080:rate=30" -frames:v 30 -c:v libx264 -preset ultrafast -f null -',
          REPO_ROOT
        );
        return performance.now() - start;
      },
      iterations,
      "ms",
      { filtergraph: "color source", frames: 30, preset: "ultrafast" }
    )
  );

  // Complex filtergraph benchmark (simulating typical YGS render)
  results.push(
    await benchmark(
      "ffmpeg-complex-filtergraph",
      "ffmpeg",
      async () => {
        const filtergraph = `
        color=c=blue:size=1920x1080:rate=30[bg];
        color=c=red:size=400x400:rate=30[overlay];
        [bg][overlay]overlay=x='(W-w)/2':y='(H-h)/2':enable='between(t,1,2)'[out];
        [out]drawtext=text='Test':fontsize=60:fontcolor=white:x=(w-tw)/2:y=(h-th)/2
      `
          .replace(/\s+/g, " ")
          .trim();

        const start = performance.now();
        await runCommand(
          `ffmpeg -y -f lavfi -i "${filtergraph}" -frames:v 90 -c:v libx264 -preset medium -f null -`,
          REPO_ROOT
        );
        return performance.now() - start;
      },
      iterations,
      "ms",
      { filtergraph: "overlay + drawtext", frames: 90, preset: "medium" }
    )
  );

  // QC pipeline benchmark (ffprobe)
  results.push(
    await benchmark(
      "ffprobe-qc-check",
      "ffmpeg",
      async () => {
        const start = performance.now();
        await runCommand(
          'ffprobe -v error -f lavfi -i "color=c=green:size=1920x1080:rate=30" -show_entries stream=width,height,r_frame_rate,duration,codec_name -of json',
          REPO_ROOT
        );
        return performance.now() - start;
      },
      iterations,
      "ms",
      { operation: "ffprobe QC validation" }
    )
  );

  return results;
}

async function runMCPBenchmarks(iterations) {
  console.log("\n🔌 MCP Server Benchmarks");
  const results = [];

  // Tool: create_job latency
  results.push(
    await benchmark(
      "mcp-create-job",
      "mcp",
      async () => {
        const start = performance.now();
        const { createJob } = await import(
          toFileUrl("servers/production-mcp/src/jobs.js")
        );
        const job = createJob({
          tool: "render",
          type: "test",
          params: { test: true },
          projectRoot: REPO_ROOT,
        });
        return performance.now() - start;
      },
      iterations,
      "ms",
      { tool: "create_job", operation: "job creation" }
    )
  );

  // Tool: validate_output_path latency
  results.push(
    await benchmark(
      "mcp-validate-path",
      "mcp",
      async () => {
        const start = performance.now();
        const { validateOutputPath } = await import(
          toFileUrl("servers/production-mcp/src/ffmpeg.js")
        );
        validateOutputPath(path.join(REPO_ROOT, "test-output.mp4"), {
          overwrite: true,
        });
        return performance.now() - start;
      },
      iterations,
      "ms",
      { tool: "validate_output_path", operation: "path validation" }
    )
  );

  // Tool: build_filtergraph latency
  results.push(
    await benchmark(
      "mcp-build-filtergraph",
      "mcp",
      async () => {
        const start = performance.now();
        const { buildSceneInvocation } = await import(
          toFileUrl("servers/production-mcp/src/ffmpeg.js")
        );
        buildSceneInvocation({
          inputs: [
            "D:/Youtube/youtube-growth-studio/.claude-plugin/icon.png",
            "D:/Youtube/youtube-growth-studio/vscode-extension/icon.png",
          ],
          filter: "overlay=x=W-w/2:y=H-h/2",
          output: path.join(REPO_ROOT, "test-output.mp4"),
          mode: "preview",
        });
        return performance.now() - start;
      },
      iterations,
      "ms",
      { tool: "build_filtergraph", operation: "filtergraph generation" }
    )
  );

  // Schema validation (Zod) - test with inline schema
  results.push(
    await benchmark(
      "mcp-schema-validation",
      "mcp",
      async () => {
        const start = performance.now();
        const { z } = await import("zod");
        const schema = z.object({
          type: z.string(),
          filtergraph: z.string(),
          outputPath: z.string(),
          codec: z.string(),
          quality: z.string(),
        });
        schema.parse({
          type: "render",
          filtergraph: "color=c=red:size=1920x1080",
          outputPath: "/projects/test.mp4",
          codec: "libx264",
          quality: "high",
        });
        return performance.now() - start;
      },
      iterations,
      "ms",
      { tool: "schema_validation", operation: "Zod schema parse (inline)" }
    )
  );

  return results;
}

async function runAgentBenchmarks(iterations) {
  console.log("\n🤖 Agent Invocation Benchmarks");
  const results = [];

  // Check agent references (fast sync operation)
  results.push(
    await benchmark(
      "agent-ref-check",
      "agent",
      async () => {
        const start = performance.now();
        await runCommand("node scripts/check-agent-refs.mjs", REPO_ROOT);
        return performance.now() - start;
      },
      iterations,
      "ms",
      {
        operation:
          "agent reference validation (21 agents, 69 instruction files)",
      }
    )
  );

  return results;
}

async function runSchemaBenchmarks(iterations) {
  console.log("\n📋 Schema Validation Benchmarks");
  const results = [];

  // Zod schema validation
  results.push(
    await benchmark(
      "zod-schema-validation",
      "schema",
      async () => {
        const start = performance.now();
        const { z } = await import("zod");
        const schema = z.object({ name: z.string(), version: z.string() });
        for (let i = 0; i < 100; i++) {
          schema.parse({ name: `test-${i}`, version: "1.0.0" });
        }
        return performance.now() - start;
      },
      iterations,
      "ms",
      { operation: "Zod schema validation (100 objects)" }
    )
  );

  return results;
}

async function runFileIOBenchmarks(iterations) {
  console.log("\n💾 File I/O Benchmarks");
  const results = [];

  // Read package.json
  results.push(
    await benchmark(
      "fs-read-package-json",
      "fileio",
      async () => {
        const start = performance.now();
        fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf-8");
        return performance.now() - start;
      },
      iterations,
      "ms",
      { operation: "fs.readFileSync (package.json)" }
    )
  );

  // Write temp file
  results.push(
    await benchmark(
      "fs-write-temp",
      "fileio",
      async () => {
        const start = performance.now();
        const tmpPath = path.join(REPO_ROOT, ".bench-tmp.json");
        fs.writeFileSync(tmpPath, JSON.stringify({ data: "x".repeat(10000) }));
        fs.unlinkSync(tmpPath);
        return performance.now() - start;
      },
      iterations,
      "ms",
      { operation: "fs.writeFileSync + unlink (10KB)" }
    )
  );

  return results;
}

async function runFullTestSuiteBenchmark(iterations) {
  console.log("\n🧪 Full Test Suite Benchmark");
  const results = [];

  results.push(
    await benchmark(
      "full-test-suite",
      "test",
      async () => {
        const start = performance.now();
        await runCommand("npm test", REPO_ROOT);
        return performance.now() - start;
      },
      Math.min(iterations, 3), // Limit full test suite runs
      "ms",
      { operation: "npm test (check:agents + test:mcp + test:e2e)" }
    )
  );

  return results;
}

async function main() {
  const options = parseArgs();
  console.log("🚀 YouTube Growth Studio - Performance Benchmarks");
  console.log(`   Iterations: ${options.iterations}`);
  console.log(`   Output: ${options.output}`);

  const suite = {
    suite: "youtube-growth-studio",
    version: JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf-8")
    ).version,
    date: new Date().toISOString(),
    environment: getEnvironment(),
    results: [],
  };

  try {
    // Run all benchmark categories
    const allResults = await Promise.all([
      runFFmpegBenchmarks(options.iterations),
      runMCPBenchmarks(options.iterations),
      runAgentBenchmarks(options.iterations),
      runSchemaBenchmarks(options.iterations),
      runFileIOBenchmarks(options.iterations),
      runFullTestSuiteBenchmark(options.iterations),
    ]);

    suite.results = allResults.flat();

    // Print summary
    console.log("\n📊 Benchmark Results Summary");
    console.log("=".repeat(80));

    const byCategory = suite.results.reduce((acc, r) => {
      if (!acc[r.category]) acc[r.category] = [];
      acc[r.category].push(r);
      return acc;
    }, {});

    for (const [category, results] of Object.entries(byCategory)) {
      console.log(`\n${category.toUpperCase()}:`);
      for (const r of results) {
        console.log(
          `  ${r.name}: ${r.mean}${r.unit} (p95: ${r.p95}, p99: ${r.p99}, σ: ${r.stdDev})`
        );
      }
    }

    // Save results
    const outputPath = path.join(REPO_ROOT, options.output);
    fs.writeFileSync(outputPath, JSON.stringify(suite, null, 2));
    console.log(`\n✅ Results saved to ${outputPath}`);

    // Compare with previous if exists
    const prevPath = path.join(REPO_ROOT, "benchmarks.baseline.json");
    if (fs.existsSync(prevPath)) {
      const prev = JSON.parse(fs.readFileSync(prevPath, "utf-8"));
      console.log("\n📈 Regression Analysis (vs baseline):");
      for (const curr of suite.results) {
        const prevResult = prev.results.find((r) => r.name === curr.name);
        if (prevResult) {
          const change =
            ((curr.mean - prevResult.mean) / prevResult.mean) * 100;
          const arrow = change > 5 ? "🔴" : change < -5 ? "🟢" : "🟡";
          console.log(
            `  ${arrow} ${curr.name}: ${change > 0 ? "+" : ""}${change.toFixed(1)}% (${prevResult.mean} → ${curr.mean})`
          );
        }
      }
    }
  } catch (err) {
    console.error("\n❌ Benchmark failed:", err);
    process.exit(1);
  }
}

main();
