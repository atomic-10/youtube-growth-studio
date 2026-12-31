#!/usr/bin/env node
// Version bump script: syncs package.json, plugin.json, marketplace.json
// Usage: node scripts/version-bump.mjs [patch|minor|major]

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const REPO_ROOT = resolve("..");
const FILES = [
  "package.json",
  ".claude-plugin/plugin.json",
  ".claude-plugin/marketplace.json",
];

const bumpType = process.argv[2] || "patch";

function bumpVersion(version, type) {
  const [major, minor, patch] = version.split(".").map(Number);
  switch (type) {
    case "major":
      return `${major + 1}.0.0`;
    case "minor":
      return `${major}.${minor + 1}.0`;
    case "patch":
      return `${major}.${minor}.${patch + 1}`;
    default:
      throw new Error(`Invalid bump type: ${type}`);
  }
}

const pkgPath = resolve(REPO_ROOT, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
const newVersion = bumpVersion(pkg.version, bumpType);

console.log(`Bumping version: ${pkg.version} → ${newVersion} (${bumpType})`);

// Update package.json
pkg.version = newVersion;
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

// Update plugin.json
const pluginPath = resolve(REPO_ROOT, ".claude-plugin/plugin.json");
const plugin = JSON.parse(readFileSync(pluginPath, "utf8"));
plugin.version = newVersion;
writeFileSync(pluginPath, JSON.stringify(plugin, null, 2) + "\n");

// Update marketplace.json
const marketPath = resolve(REPO_ROOT, ".claude-plugin/marketplace.json");
const market = JSON.parse(readFileSync(marketPath, "utf8"));
market.version = newVersion;
writeFileSync(marketPath, JSON.stringify(market, null, 2) + "\n");

console.log("Updated all version files.");
console.log("Run: npm run changelog -- " + newVersion);
console.log(
  'Then: git add . && git commit -m "chore: release v' +
    newVersion +
    '" && git tag v' +
    newVersion
);
