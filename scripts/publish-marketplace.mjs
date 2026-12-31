#!/usr/bin/env node
// Marketplace publish script: validates and publishes plugin to marketplace
// Usage: node scripts/publish-marketplace.mjs [--dry-run]

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const REPO_ROOT = resolve(".");
const PLUGIN_PATH = resolve(REPO_ROOT, ".claude-plugin", "plugin.json");
const MARKET_PATH = resolve(REPO_ROOT, ".claude-plugin", "marketplace.json");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");

function run(cmd, args, opts = {}) {
  const result = spawnSync(cmd, args, {
    encoding: "utf8",
    shell: false,
    ...opts,
  });
  if (result.status !== 0) {
    throw new Error(
      `Command failed: ${cmd} ${args.join(" ")}\n${result.stderr}`
    );
  }
  return result;
}

function validatePlugin() {
  if (!existsSync(PLUGIN_PATH)) {
    throw new Error(`Plugin manifest not found: ${PLUGIN_PATH}`);
  }
  const plugin = JSON.parse(readFileSync(PLUGIN_PATH, "utf8"));
  const required = ["name", "version", "description", "author", "mcpServers"];
  for (const field of required) {
    if (!plugin[field]) {
      throw new Error(`Plugin manifest missing required field: ${field}`);
    }
  }
  if (!plugin.author?.name) {
    throw new Error("Plugin manifest author.name is required");
  }
  if (!existsSync(resolve(REPO_ROOT, plugin.mcpServers))) {
    throw new Error(`MCP servers config not found: ${plugin.mcpServers}`);
  }
  if (plugin.icon && !existsSync(resolve(REPO_ROOT, plugin.icon))) {
    throw new Error(`Plugin icon not found: ${plugin.icon}`);
  }
  console.log("✓ Plugin manifest valid");
  return plugin;
}

function validateMarketplace() {
  if (!existsSync(MARKET_PATH)) {
    throw new Error(`Marketplace manifest not found: ${MARKET_PATH}`);
  }
  const market = JSON.parse(readFileSync(MARKET_PATH, "utf8"));
  if (!market.name || !market.plugins || !Array.isArray(market.plugins)) {
    throw new Error(
      "Marketplace manifest invalid: missing name or plugins array"
    );
  }
  const plugin = market.plugins.find((p) => p.name === "youtube-growth-studio");
  if (!plugin) {
    throw new Error(
      "Marketplace manifest missing youtube-growth-studio plugin entry"
    );
  }
  console.log("✓ Marketplace manifest valid");
  return market;
}

function checkGitClean() {
  const result = spawnSync("git", ["status", "--porcelain"], {
    encoding: "utf8",
    shell: false,
  });
  if (result.stdout.trim()) {
    console.warn(
      "⚠ Working tree not clean — consider committing changes first"
    );
    console.warn(result.stdout);
    return false;
  }
  console.log("✓ Working tree clean");
  return true;
}

function checkTests() {
  console.log("Running test suite...");
  const result = spawnSync("npm", ["test"], {
    encoding: "utf8",
    shell: false,
    cwd: REPO_ROOT,
  });
  if (result.status !== 0) {
    throw new Error(`Tests failed:\n${result.stdout}\n${result.stderr}`);
  }
  console.log("✓ All tests passed");
  return true;
}

function buildChangelog() {
  console.log("Generating changelog...");
  run("node", ["scripts/changelog.mjs"], { cwd: REPO_ROOT });
  console.log("✓ Changelog generated");
}

function main() {
  console.log("=== Marketplace Publish ===");
  console.log(dryRun ? "(dry run mode)" : "");

  const plugin = validatePlugin();
  const market = validateMarketplace();

  console.log(`\nPlugin: ${plugin.name} v${plugin.version}`);
  console.log(`Marketplace: ${market.name}`);

  if (!dryRun) {
    checkGitClean();
    checkTests();
    buildChangelog();
  } else {
    console.log("⚠ Skipping git clean check, tests, and changelog (dry run)");
  }

  console.log("\n=== Validation Complete ===");
  console.log(`Plugin ready for marketplace: ${plugin.name}@${plugin.version}`);
  console.log("Next steps:");
  console.log(
    '  1. git add . && git commit -m "chore: release v' + plugin.version + '"'
  );
  console.log("  2. git tag v" + plugin.version);
  console.log("  3. git push origin main --tags");
  console.log("  4. Create GitHub Release with changelog");
  console.log("  5. Submit to Claude Code marketplace (manual step)");

  if (dryRun) {
    console.log("\n✓ Dry run successful — no changes made");
  }
}

main();
