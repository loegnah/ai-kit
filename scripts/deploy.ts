import { homedir } from "node:os";
import { basename, join } from "node:path";

import { $ } from "bun";

import plugin from "../.claude-plugin/plugin.json";

const repoRoot = join(import.meta.dir, "..");
const installedSkillsDir = join(homedir(), ".agents/skills");
export const agentTargets = [
  {
    label: "claude-agent",
    sourceDir: join(repoRoot, "skills/loegg/action/global-setup/agents/claude"),
    targetDir: join(homedir(), ".claude/agents"),
  },
  {
    label: "antigravity-agent",
    sourceDir: join(repoRoot, "skills/loegg/action/global-setup/agents/antigravity"),
    targetDir: join(homedir(), ".gemini/config/agents"),
  },
];

export const skillTargets = plugin.skills.map((skillPath) => ({
  skillName: basename(skillPath),
  source: join(repoRoot, skillPath),
  target: join(installedSkillsDir, basename(skillPath)),
}));

if (import.meta.main) {
  for (const { skillName, source, target } of skillTargets) {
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
}
