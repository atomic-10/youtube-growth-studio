import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(full) : [full];
});
const agentNames = new Set(walk("agents").filter((file) => file.endsWith(".md")).map((file) => path.basename(file, ".md")));
const checkedFiles = ["agents", "commands", "skills"].flatMap(walk).filter((file) => file.endsWith(".md"));
const missing = [];
for (const file of checkedFiles) {
  const contents = fs.readFileSync(file, "utf8");
  for (const match of contents.matchAll(/`([a-z][a-z0-9-]+-agent)`/g)) {
    if (!agentNames.has(match[1])) missing.push(`${file}: ${match[1]}`);
  }
}
for (const removed of ["agents/animation-agent.md", "commands/animate.md", "skills/animate/SKILL.md"]) {
  if (fs.existsSync(removed)) missing.push(`${removed}: animation entrypoint should be removed`);
}
if (missing.length) {
  console.error(missing.join("\n"));
  process.exit(1);
}
console.log(`Agent and animation checks passed (${agentNames.size} agents, ${checkedFiles.length} instruction files).`);
