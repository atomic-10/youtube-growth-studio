import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const AGENTS_DIR = resolve("agents");
const COMMANDS_DIR = resolve("commands");
const SKILLS_DIR = resolve("skills");

function getAgentNames() {
  const files = readFileSync(AGENTS_DIR, "utf8")
    .split("\n")
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(".md", ""));
  return new Set(files);
}

function getReferencedAgents(dir) {
  const files = readFileSync(dir, "utf8")
    .split("\n")
    .filter((f) => f.endsWith(".md"));

  const refs = new Set();
  for (const file of files) {
    const content = readFileSync(resolve(dir, file), "utf8");
    const matches = content.match(/@?([a-z-]+-agent)/g);
    if (matches) {
      for (const m of matches) {
        refs.add(m.replace("@", ""));
      }
    }
  }
  return refs;
}

test("all agents have at least one reference in commands or skills", () => {
  const agents = getAgentNames();
  const cmdRefs = getReferencedAgents(COMMANDS_DIR);
  const skillRefs = getReferencedAgents(SKILLS_DIR);
  const allRefs = new Set([...cmdRefs, ...skillRefs]);

  const unreferenced = [...agents].filter((a) => !allRefs.has(a));
  assert.strictEqual(
    unreferenced.length,
    0,
    `Unreferenced agents: ${unreferenced.join(", ")}`
  );
});

test("no commands/skills reference non-existent agents", () => {
  const agents = getAgentNames();
  const cmdRefs = getReferencedAgents(COMMANDS_DIR);
  const skillRefs = getReferencedAgents(SKILLS_DIR);
  const allRefs = new Set([...cmdRefs, ...skillRefs]);

  const invalid = [...allRefs].filter((r) => !agents.has(r));
  assert.strictEqual(
    invalid.length,
    0,
    `Invalid agent references: ${invalid.join(", ")}`
  );
});
