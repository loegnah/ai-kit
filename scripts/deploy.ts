import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { parseArgs } from "node:util";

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

const rsyncFlags = ["-a", "--delete", "--exclude", ".claude", "--exclude", ".DS_Store"];

async function previewSkill(source: string, target: string) {
  const itemized =
    await $`rsync ${rsyncFlags} --dry-run --checksum --itemize-changes ${source}/ ${target}/`.text();
  return itemized.split("\n").flatMap((line) => {
    const [, flags, path] = line.match(/^(\S+)\s+(.+)$/) ?? [];
    if (!flags || !path) return [];
    if (flags === "*deleting") return [`delete  ${path}`];
    const isFileOrLinkTransfer = /^[<>ch][fL]/.test(flags);
    if (!isFileOrLinkTransfer) return [];
    return [`${existsSync(join(target, path)) ? "update" : "create"}  ${path}`];
  });
}

async function previewAgent(source: string, target: string) {
  const installed = Bun.file(target);
  if (!(await installed.exists())) return [`create  ${basename(target)}`];
  const isUnchanged = (await installed.text()) === (await Bun.file(source).text());
  return isUnchanged ? [] : [`update  ${basename(target)}`];
}

function printChanges(heading: string, changes: string[]) {
  console.log(`${heading}${changes.length === 0 ? " (no changes)" : ""}`);
  for (const change of changes) console.log(`  ${change}`);
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { "dry-run": { type: "boolean", default: false } } });
  const isDryRun = values["dry-run"];
  if (isDryRun) console.log("dry-run: nothing will be written");

  for (const { skillName, source, target } of skillTargets) {
    const heading = `skill  ${skillName} -> ${target}`;
    if (isDryRun) {
      printChanges(heading, await previewSkill(source, target));
      continue;
    }
    await $`rsync ${rsyncFlags} ${source}/ ${target}/`;
    console.log(heading);
  }

  for (const { label, sourceDir, targetDir } of agentTargets) {
    const templateNames = await Array.fromAsync(new Bun.Glob("*.md").scan(sourceDir));
    if (isDryRun) {
      const changes = await Promise.all(
        templateNames.map((name) => previewAgent(join(sourceDir, name), join(targetDir, name))),
      );
      printChanges(`${label} -> ${targetDir}`, changes.flat());
      continue;
    }
    await $`mkdir -p ${targetDir}`;
    for (const templateName of templateNames) {
      await $`cp ${join(sourceDir, templateName)} ${targetDir}/`;
      console.log(`${label}  ${templateName} -> ${targetDir}`);
    }
  }
}
