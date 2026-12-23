import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { parseArgs, styleText } from "node:util";

import { $ } from "bun";

import plugin from "../.claude-plugin/plugin.json";
import { commitTargets, type CommitOutcome } from "./deploy-commit";

const repoRoot = join(import.meta.dir, "..");
const installedSkillsDir = join(homedir(), ".agents/skills");
const agentTargets = [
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

const skillTargets = plugin.skills.map((skillPath) => ({
  skillName: basename(skillPath),
  source: join(repoRoot, skillPath),
  target: join(installedSkillsDir, basename(skillPath)),
}));

type ChangeKind = "create" | "update" | "delete";
type Change = { kind: ChangeKind; path: string };
type DeployResult =
  | { status: "checked"; label: string; target: string; changes: Change[] }
  | { status: "skipped"; label: string; reason: string };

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

function printCommitLine(color: "green" | "blue" | "yellow" | "red", text: string, detail = "") {
  console.log(`      ${styleText(color, `● ${text}`)}${detail && `  ${styleText("dim", detail)}`}`);
}

function printError(error: string) {
  for (const line of error.split("\n")) console.log(`        ${styleText("red", line)}`);
}

function printCommit(outcome: CommitOutcome, hasChanges: boolean) {
  switch (outcome.status) {
    case "not-in-repo":
      if (hasChanges) printCommitLine("yellow", "not committed: not in a git repo");
      return;
    case "clean":
      if (hasChanges) printCommitLine("yellow", "not committed: git sees no changes");
      return;
    case "pending":
      printCommitLine("blue", "to commit");
      return;
    case "failed":
      printCommitLine("red", "commit failed");
      printError(outcome.error);
      return;
    case "committed":
      printCommitLine("green", `commit ${outcome.rev}`, outcome.message);
      printPush(outcome.push);
  }
}

function printPush(push: Extract<CommitOutcome, { status: "committed" }>["push"]) {
  switch (push.status) {
    case "pushed":
      printCommitLine("green", `pushed → ${push.upstream}`);
      return;
    case "no-upstream":
      printCommitLine("yellow", "not pushed: no upstream branch");
      return;
    case "failed":
      printCommitLine("red", "push failed");
      printError(push.error);
  }
}

function printResult(result: DeployResult, commits: Map<string, CommitOutcome>, isDryRun: boolean) {
  if (result.status === "skipped") {
    printSkipped(result.label, result.reason);
    return;
  }
  const { label, target, changes } = result;
  const hasChanges = changes.length > 0;
  if (hasChanges) printChanged(label, target, changes, isDryRun);
  else printUnchanged(label);
  const commit = commits.get(target);
  if (commit) printCommit(commit, hasChanges);
}

function printSummary(results: DeployResult[], isDryRun: boolean) {
  const checked = results.filter((result) => result.status === "checked");
  const changedCount = checked.filter(({ changes }) => changes.length > 0).length;
  const skippedCount = results.length - checked.length;
  const changedLabel = isDryRun ? "to deploy" : "deployed";
  const parts = [
    styleText(changedCount > 0 ? ["bold", "green"] : "dim", `${changedCount} ${changedLabel}`),
    styleText("dim", `${checked.length - changedCount} up to date`),
    styleText(skippedCount > 0 ? "yellow" : "dim", `${skippedCount} skipped`),
  ];
  console.log(`\n${parts.join(styleText("dim", " · "))}`);
}

async function deploySkill(
  { skillName, source, target }: (typeof skillTargets)[number],
  isDryRun: boolean,
): Promise<DeployResult> {
  const changes = await findSkillChanges(source, target);
  if (changes.length > 0 && !isDryRun) await $`rsync ${rsyncFlags} ${source}/ ${target}/`;
  return { status: "checked", label: skillName, target, changes };
}

async function deployAgents(
  { label, sourceDir, toolHome, targetDir }: (typeof agentTargets)[number],
  isDryRun: boolean,
): Promise<DeployResult> {
  if (!existsSync(toolHome)) {
    const reason = `${shortenHome(toolHome)} not found, nothing deployed here`;
    return { status: "skipped", label, reason };
  }
  const changes = await findAgentChanges(sourceDir, targetDir);
  if (changes.length > 0 && !isDryRun) {
    await $`mkdir -p ${targetDir}`;
    for (const { path } of changes) await $`cp ${join(sourceDir, path)} ${targetDir}/`;
  }
  return { status: "checked", label, target: targetDir, changes };
}

function hasCommitFailure(outcome: CommitOutcome) {
  if (outcome.status === "failed") return true;
  return outcome.status === "committed" && outcome.push.status === "failed";
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      "dry-run": { type: "boolean", default: false },
      commit: { type: "boolean", default: false },
    },
  });
  const isDryRun = values["dry-run"];
  if (isDryRun) console.log(styleText(["bold", "blue"], "DRY RUN: nothing will be written"));

  const skillResults: DeployResult[] = [];
  for (const target of skillTargets) skillResults.push(await deploySkill(target, isDryRun));
  const agentResults: DeployResult[] = [];
  for (const target of agentTargets) agentResults.push(await deployAgents(target, isDryRun));
  const results = [...skillResults, ...agentResults];

  const deployedTargets = results
    .filter((result) => result.status === "checked")
    .map(({ target, changes }) => ({ path: target, hasChanges: changes.length > 0 }));
  const commits = values.commit
    ? await commitTargets(deployedTargets, isDryRun)
    : new Map<string, CommitOutcome>();

  printSection("Skills");
  for (const result of skillResults) printResult(result, commits, isDryRun);
  printSection("Subagents");
  for (const result of agentResults) printResult(result, commits, isDryRun);
  printSummary(results, isDryRun);

  if ([...commits.values()].some(hasCommitFailure)) process.exitCode = 1;
}
