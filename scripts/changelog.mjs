#!/usr/bin/env node
// Changelog generator from conventional commits
// Usage: node scripts/changelog.mjs [version] [--since=<tag>]

import { execSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const REPO_ROOT = resolve("..");
const CHANGELOG_PATH = resolve(REPO_ROOT, "CHANGELOG.md");

const args = process.argv.slice(2);
const version = args.find((a) => !a.startsWith("--")) || "Unreleased";
const sinceTag = args.find((a) => a.startsWith("--since="))?.split("=")[1];

function getCommits(since) {
  const range = since ? `${since}..HEAD` : "HEAD";
  const cmd = `git log ${range} --pretty=format:"%s|%b|%h" --no-merges`;
  try {
    return execSync(cmd, { cwd: REPO_ROOT, encoding: "utf8" })
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const [subject, body, hash] = line.split("|");
        return { subject, body, hash };
      });
  } catch {
    return [];
  }
}

function categorize(commits) {
  const categories = {
    Features: [],
    Fixes: [],
    Docs: [],
    Refactor: [],
    Tests: [],
    CI: [],
    Chore: [],
    Breaking: [],
    Other: [],
  };

  for (const c of commits) {
    const match = c.subject.match(/^(\w+)(\(.+\))?!?:\s*(.+)/);
    if (!match) {
      categories.Other.push(c);
      continue;
    }

    const [, type, , desc] = match;
    const entry = `- ${desc} (${c.hash})`;

    switch (type.toLowerCase()) {
      case "feat":
        categories.Features.push(entry);
        break;
      case "fix":
        categories.Fixes.push(entry);
        break;
      case "docs":
        categories.Docs.push(entry);
        break;
      case "refactor":
        categories.Refactor.push(entry);
        break;
      case "test":
        categories.Tests.push(entry);
        break;
      case "ci":
        categories.CI.push(entry);
        break;
      case "chore":
        categories.Chore.push(entry);
        break;
      default:
        if (type.toLowerCase().includes("break")) {
          categories.Breaking.push(entry);
        } else {
          categories.Other.push(entry);
        }
    }
  }

  return categories;
}

function renderSection(title, items) {
  if (!items.length) return "";
  return `### ${title}\n\n${items.join("\n")}\n`;
}

function generateChangelog(version, commits) {
  const cats = categorize(commits);
  const date = new Date().toISOString().split("T")[0];
  const header =
    version === "Unreleased" ? `## [Unreleased]` : `## [${version}] - ${date}`;

  const sections = [
    renderSection("Breaking Changes", cats.Breaking),
    renderSection("Features", cats.Features),
    renderSection("Fixes", cats.Fixes),
    renderSection("Documentation", cats.Docs),
    renderSection("Refactor", cats.Refactor),
    renderSection("Tests", cats.Tests),
    renderSection("CI/CD", cats.CI),
    renderSection("Chore", cats.Chore),
    renderSection("Other", cats.Other),
  ]
    .filter(Boolean)
    .join("\n");

  return `${header}\n\n${sections}\n`;
}

function updateChangelog(newEntry) {
  let content = "";
  if (existsSync(CHANGELOG_PATH)) {
    content = readFileSync(CHANGELOG_PATH, "utf8");
  } else {
    content =
      "# Changelog\n\nAll notable changes to this project will be documented in this file.\n\n";
  }

  // Insert after first heading
  const lines = content.split("\n");
  let insertIndex = lines.findIndex((l) => l.startsWith("## [")) || 1;
  if (insertIndex === -1) insertIndex = lines.length;

  lines.splice(insertIndex, 0, newEntry);
  writeFileSync(CHANGELOG_PATH, lines.join("\n"));
}

const commits = getCommits(sinceTag);
const entry = generateChangelog(version, commits);

if (version !== "Unreleased") {
  updateChangelog(entry);
  console.log(`Updated CHANGELOG.md for version ${version}`);
} else {
  console.log(entry);
}
