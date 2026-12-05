import { homedir } from "node:os";
import { join } from "node:path";

import { $ } from "bun";

import { agentTargets, skillTargets } from "./deploy";

const repoRoot = join(import.meta.dir, "..");
const deployedPaths = [
  ...skillTargets.map(({ target }) => target),
  ...agentTargets.map(({ targetDir }) => targetDir),
  // Mirrors the `command:deploy` script in package.json.
  join(homedir(), ".agents/commands"),
];

const pathsByRepo = new Map<string, string[]>();
for (const path of deployedPaths) {
  const toplevel = await $`git -C ${path} rev-parse --show-toplevel`.nothrow().quiet();
  if (toplevel.exitCode !== 0) {
    console.log(`skip   ${path} (not in a git repo)`);
    continue;
  }
  const repo = toplevel.text().trim();
  pathsByRepo.set(repo, [...(pathsByRepo.get(repo) ?? []), path]);
}

const sourceRev = (await $`git -C ${repoRoot} rev-parse --short HEAD`.text()).trim();
const stamp = new Date().toLocaleString("sv-SE").slice(0, 16);
const message = `chore: deploy from ai-kit@${sourceRev} (${stamp})`;

for (const [repo, paths] of pathsByRepo) {
  const status = await $`git -C ${repo} status --porcelain -- ${paths}`.text();
  if (!status.trim()) {
    console.log(`clean  ${repo}`);
    continue;
  }
  await $`git -C ${repo} add -A -- ${paths}`;
  // Pathspec commit keeps the user's unrelated staged changes out of this commit.
  await $`git -C ${repo} commit -m ${message} -- ${paths}`.quiet();
  console.log(`commit ${repo}: ${message}`);

  const upstream = await $`git -C ${repo} rev-parse --abbrev-ref @{u}`.nothrow().quiet();
  if (upstream.exitCode !== 0) {
    console.log(`skip   ${repo} push (no upstream)`);
    continue;
  }
  const push = await $`git -C ${repo} push`.nothrow();
  if (push.exitCode !== 0) {
    console.error(`fail   ${repo} push`);
    process.exitCode = 1;
    continue;
  }
  console.log(`push   ${repo} -> ${upstream.text().trim()}`);
}
