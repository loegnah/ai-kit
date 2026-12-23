import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { parseArgs, styleText } from "node:util";

import { $ } from "bun";

import plugin from "../.claude-plugin/plugin.json";

const repoRoot = join(import.meta.dir, "..");
const installedSkillsDir = join(homedir(), ".agents/skills");
export const agentTargets = [
  {
    label: "claude-agent",
    sourceDir: join(repoRoot, "skills/loegg/action/global-setup/agents/claude"),
    toolHome: join(homedir(), ".claude"),
    targetDir: join(homedir(), ".claude/agents"),
  },
  {
    label: "antigravity-agent",
    sourceDir: join(repoRoot, "skills/loegg/action/global-setup/agents/antigravity"),
    toolHome: join(homedir(), ".gemini"),
    targetDir: join(homedir(), ".gemini/config/agents"),
  },
];

export const skillTargets = plugin.skills.map((skillPath) => ({
  skillName: basename(skillPath),
  source: join(repoRoot, skillPath),
  target: join(installedSkillsDir, basename(skillPath)),
}));

type ChangeKind = "create" | "update" | "delete";
type Change = { kind: ChangeKind; path: string };

const changeStyles = {
  create: { symbol: "+", color: "green" },
  update: { symbol: "~", color: "yellow" },
  delete: { symbol: "-", color: "red" },
} as const;

const rsyncFlags = [
  "-a",
  "--checksum",
  "--delete",
  "--exclude",
  ".claude",
  "--exclude",
  ".DS_Store",
];

async function findSkillChanges(source: string, target: string): Promise<Change[]> {
  const itemized =
    await $`rsync ${rsyncFlags} --dry-run --itemize-changes ${source}/ ${target}/`.text();
  return itemized.split("\n").flatMap((line): Change[] => {
    const [, flags, path] = line.match(/^(\S+)\s+(.+)$/) ?? [];
    if (!flags || !path) return [];
    if (flags === "*deleting") return [{ kind: "delete", path }];
    const isFileOrLinkTransfer = /^[<>ch][fL]/.test(flags);
    const isFileModeChange = /^\.f...p/.test(flags);
    if (!isFileOrLinkTransfer && !isFileModeChange) return [];
    return [{ kind: existsSync(join(target, path)) ? "update" : "create", path }];
  });
}

async function findAgentChanges(sourceDir: string, targetDir: string): Promise<Change[]> {
  const templateNames = await Array.fromAsync(new Bun.Glob("*.md").scan(sourceDir));
  const changes = await Promise.all(
    templateNames.sort().map(async (path): Promise<Change[]> => {
      const installed = Bun.file(join(targetDir, path));
      if (!(await installed.exists())) return [{ kind: "create", path }];
      const isUnchanged =
        (await installed.text()) === (await Bun.file(join(sourceDir, path)).text());
      return isUnchanged ? [] : [{ kind: "update", path }];
    }),
  );
  return changes.flat();
}

function shortenHome(path: string) {
  return path.startsWith(`${homedir()}/`) ? path.replace(homedir(), "~") : path;
}

function printSection(title: string) {
  console.log(`\n${styleText(["bold", "cyan"], title)}`);
}

function printUnchanged(label: string) {
  console.log(`  ${styleText("dim", `= ${label}  up to date`)}`);
}

function printSkipped(label: string, reason: string) {
  console.log(
    `  ${styleText("yellow", "○")} ${label}  ${styleText("yellow", `skipped: ${reason}`)}`,
  );
}

function printChanged(label: string, target: string, changes: Change[], isDryRun: boolean) {
  const marker = isDryRun ? styleText("blue", "→") : styleText("green", "✔");
  const destination = styleText("dim", `→ ${shortenHome(target)}`);
  console.log(`  ${marker} ${styleText("bold", label)}  ${destination}`);
  for (const { kind, path } of changes) {
    const { symbol, color } = changeStyles[kind];
    console.log(`      ${styleText(color, `${symbol} ${kind}`)}  ${path}`);
  }
}

function printSummary(
  changedCount: number,
  unchangedCount: number,
  skippedCount: number,
  isDryRun: boolean,
) {
  const changedLabel = isDryRun ? "to deploy" : "deployed";
  const parts = [
    styleText(changedCount > 0 ? ["bold", "green"] : "dim", `${changedCount} ${changedLabel}`),
    styleText("dim", `${unchangedCount} up to date`),
    styleText(skippedCount > 0 ? "yellow" : "dim", `${skippedCount} skipped`),
  ];
  console.log(`\n${parts.join(styleText("dim", " · "))}`);
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { "dry-run": { type: "boolean", default: false } } });
  const isDryRun = values["dry-run"];
  let changedCount = 0;
  let unchangedCount = 0;
  let skippedCount = 0;

  if (isDryRun) console.log(styleText(["bold", "blue"], "DRY RUN: nothing will be written"));

  printSection("Skills");
  for (const { skillName, source, target } of skillTargets) {
    const changes = await findSkillChanges(source, target);
    if (changes.length === 0) {
      unchangedCount++;
      printUnchanged(skillName);
      continue;
    }
    if (!isDryRun) await $`rsync ${rsyncFlags} ${source}/ ${target}/`;
    changedCount++;
    printChanged(skillName, target, changes, isDryRun);
  }

  printSection("Subagents");
  for (const { label, sourceDir, toolHome, targetDir } of agentTargets) {
    if (!existsSync(toolHome)) {
      skippedCount++;
      printSkipped(label, `${shortenHome(toolHome)} not found, nothing deployed here`);
      continue;
    }
    const changes = await findAgentChanges(sourceDir, targetDir);
    if (changes.length === 0) {
      unchangedCount++;
      printUnchanged(label);
      continue;
    }
    if (!isDryRun) {
      await $`mkdir -p ${targetDir}`;
      for (const { path } of changes) await $`cp ${join(sourceDir, path)} ${targetDir}/`;
    }
    changedCount++;
    printChanged(label, targetDir, changes, isDryRun);
  }

  printSummary(changedCount, unchangedCount, skippedCount, isDryRun);
}
