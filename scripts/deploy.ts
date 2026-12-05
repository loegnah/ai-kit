import { homedir } from "node:os";
import { basename, join } from "node:path";

import { $ } from "bun";

import plugin from "../.claude-plugin/plugin.json";

const repoRoot = join(import.meta.dir, "..");
const installedSkillsDir = join(homedir(), ".agents/skills");
const agentTargets = [
  {
    label: "claude-agent",
    sourceDir: join(repoRoot, "skills/loegg/action/setup/agents/claude"),
    targetDir: join(homedir(), ".claude/agents"),
  },
  {
    label: "antigravity-agent",
    sourceDir: join(repoRoot, "skills/loegg/action/setup/agents/antigravity"),
    targetDir: join(homedir(), ".gemini/config/agents"),
  },
];

for (const skillPath of plugin.skills) {
  const skillName = basename(skillPath);
  const source = join(repoRoot, skillPath);
  const target = join(installedSkillsDir, skillName);
  await $`rsync -a --delete --exclude .claude --exclude .DS_Store ${source}/ ${target}/`;
  console.log(`skill  ${skillName} -> ${target}`);
}

for (const { label, sourceDir, targetDir } of agentTargets) {
  await $`mkdir -p ${targetDir}`;
  for (const templateName of await Array.fromAsync(new Bun.Glob("*.md").scan(sourceDir))) {
    await $`cp ${join(sourceDir, templateName)} ${targetDir}/`;
    console.log(`${label}  ${templateName} -> ${targetDir}`);
  }
}
