import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

import { $ } from "bun";

const repoRoot = join(import.meta.dir, "..");

type PushOutcome =
  | { status: "pushed"; upstream: string }
  | { status: "no-upstream" }
  | { status: "failed"; error: string };

export type CommitOutcome =
  | { status: "not-in-repo" }
  | { status: "clean" }
  | { status: "pending" }
  | { status: "failed"; error: string }
  | { status: "committed"; rev: string; message: string; push: PushOutcome };

export type DeployedTarget = { path: string; hasChanges: boolean };

async function findRepo(path: string) {
  let existingDir = path;
  while (!existsSync(existingDir)) existingDir = dirname(existingDir);
  const toplevel = await $`git -C ${existingDir} rev-parse --show-toplevel`.nothrow().quiet();
  return toplevel.exitCode === 0 ? toplevel.text().trim() : undefined;
}

async function buildMessage() {
  const sourceRev = (await $`git -C ${repoRoot} rev-parse --short HEAD`.text()).trim();
  const stamp = new Date().toLocaleString("sv-SE").slice(0, 16);
  return `chore: deploy from ai-kit@${sourceRev} (${stamp})`;
}

async function push(repo: string): Promise<PushOutcome> {
  const upstream = await $`git -C ${repo} rev-parse --abbrev-ref @{u}`.nothrow().quiet();
  if (upstream.exitCode !== 0) return { status: "no-upstream" };
  const result = await $`git -C ${repo} push`.nothrow().quiet();
  if (result.exitCode !== 0) return { status: "failed", error: result.stderr.toString().trim() };
  return { status: "pushed", upstream: upstream.text().trim() };
}

async function commitAndPush(
  repo: string,
  paths: string[],
  message: string,
): Promise<CommitOutcome> {
  const added = await $`git -C ${repo} add -A -- ${paths}`.nothrow().quiet();
  if (added.exitCode !== 0) return { status: "failed", error: added.stderr.toString().trim() };
  // Pathspec commit keeps the user's unrelated staged changes out of this commit.
  const committed = await $`git -C ${repo} commit -m ${message} -- ${paths}`.nothrow().quiet();
  if (committed.exitCode !== 0) {
    const error = `${committed.stderr}${committed.stdout}`.trim();
    return { status: "failed", error };
  }
  const rev = (await $`git -C ${repo} rev-parse --short HEAD`.text()).trim();
  return { status: "committed", rev, message, push: await push(repo) };
}

export async function commitTargets(targets: DeployedTarget[], isDryRun: boolean) {
  const outcomes = new Map<string, CommitOutcome>();
  const dirtyPathsByRepo = new Map<string, string[]>();

  for (const { path, hasChanges } of targets) {
    const repo = await findRepo(path);
    if (!repo) {
      outcomes.set(path, { status: "not-in-repo" });
      continue;
    }
    const status = await $`git -C ${repo} status --porcelain -- ${path}`.text();
    const willBeDirty = isDryRun && hasChanges;
    if (!status.trim() && !willBeDirty) {
      outcomes.set(path, { status: "clean" });
      continue;
    }
    outcomes.set(path, { status: "pending" });
    dirtyPathsByRepo.set(repo, [...(dirtyPathsByRepo.get(repo) ?? []), path]);
  }
  if (isDryRun || dirtyPathsByRepo.size === 0) return outcomes;

  const message = await buildMessage();
  for (const [repo, paths] of dirtyPathsByRepo) {
    const outcome = await commitAndPush(repo, paths, message);
    for (const path of paths) outcomes.set(path, outcome);
  }
  return outcomes;
}
