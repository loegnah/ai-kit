import { existsSync } from "node:fs";
import { join } from "node:path";

import manifest from "../upstream.json";

type Ref = { commit: string; version: string; basis: string };
type Source = {
  repo: string;
  version: { file: string; pattern: string };
  baseline: Ref | null;
  exceptions?: (Ref & { loegg: string[] })[];
};
type Vendor = Ref & { path: string; source: string; scope: string[] };

const repoRoot = join(import.meta.dir, "../../../..");
const sources = manifest.sources as Record<string, Source>;
const vendors = manifest.vendors as Vendor[];

const usage = `Usage: bun run .agents/skills/update-loegg/scripts/upstream.ts <command>

  fetch [name...]                    clone into .upstream/<name>, or fast-forward an existing clone
  status [name...]                   baseline vs. current version, commits and files changed since
  log  <name> [--from <rev>] [path...]   commits since the baseline touching path (default: whole repo)
  diff <name> [--from <rev>] [path...]   patch since the baseline

Sources: ${Object.keys(sources).join(", ")}
Baselines live in .agents/skills/update-loegg/upstream.json.`;

const cloneDir = (name: string) => join(repoRoot, ".upstream", name);

function git(name: string, args: string[], inherit = false) {
  const proc = Bun.spawnSync(["git", "-C", cloneDir(name), ...args], {
    stdout: inherit ? "inherit" : "pipe",
    stderr: inherit ? "inherit" : "pipe",
  });
  if (proc.exitCode !== 0) {
    const detail = proc.stderr?.toString().trim();
    throw new Error(
      `git ${args.join(" ")} failed in .upstream/${name}${detail ? `: ${detail}` : ""}`,
    );
  }
  return proc.stdout?.toString().trim() ?? "";
}

function pick(names: string[]) {
  const unknown = names.filter((name) => !(name in sources));
  if (unknown.length) throw new Error(`unknown source: ${unknown.join(", ")}`);
  return names.length ? names : Object.keys(sources);
}

function requireClone(name: string) {
  if (!existsSync(join(cloneDir(name), ".git"))) {
    throw new Error(`.upstream/${name} is missing; run: upstream.ts fetch ${name}`);
  }
}

function versionAt(name: string, rev: string) {
  const { file, pattern } = sources[name]!.version;
  let text = "";
  try {
    text = git(name, ["show", `${rev}:${file}`]);
  } catch {
    // the version file does not exist at this revision
  }
  return new RegExp(pattern, "m").exec(text)?.[1] ?? "?";
}

function fetchSource(name: string) {
  const dir = cloneDir(name);
  if (!existsSync(join(dir, ".git"))) {
    console.log(`clone ${name}`);
    const proc = Bun.spawnSync(["git", "clone", sources[name]!.repo, dir], {
      stdout: "inherit",
      stderr: "inherit",
    });
    if (proc.exitCode !== 0) throw new Error(`git clone ${sources[name]!.repo} failed`);
    return;
  }
  console.log(`update ${name}`);
  git(name, ["pull", "--ff-only", "--tags"], true);
}

function line(label: string, name: string, ref: Ref, scope: string[] = []) {
  const head = git(name, ["rev-parse", "HEAD"]);
  const range = `${ref.commit}..${head}`;
  const commits = git(name, [
    "rev-list",
    "--count",
    range,
    ...(scope.length ? ["--", ...scope] : []),
  ]);
  return `  ${label}: ${ref.version} @ ${ref.commit.slice(0, 7)}, ${commits} commit(s) since${scope.length ? ` touching ${scope.join(" ")}` : ""}`;
}

function status(name: string) {
  const { baseline, exceptions = [] } = sources[name]!;
  if (!existsSync(join(cloneDir(name), ".git"))) {
    console.log(`${name}: not fetched`);
    return;
  }
  const head = git(name, ["rev-parse", "HEAD"]);
  const headLabel = `${versionAt(name, head)} @ ${head.slice(0, 7)}`;
  if (!baseline) {
    console.log(`${name}: baseline unknown; head ${headLabel}`);
    return;
  }
  const files = git(name, ["diff", "--name-only", baseline.commit, head])
    .split("\n")
    .filter(Boolean).length;
  console.log(`${name}: head ${headLabel}; ${files} file(s) differ from the baseline`);
  console.log(line("baseline", name, baseline));
  for (const exception of exceptions) {
    console.log(line(`exception ${exception.loegg.join(", ")}`, name, exception));
  }
  for (const vendor of vendors.filter((entry) => entry.source === name)) {
    console.log(
      line(`vendor ${vendor.path.replace("skills/loegg/", "")}`, name, vendor, vendor.scope),
    );
  }
}

function range(name: string, args: string[]) {
  requireClone(name);
  const fromAt = args.indexOf("--from");
  const from = fromAt >= 0 ? args[fromAt + 1] : sources[name]!.baseline?.commit;
  if (!from) throw new Error(`${name} has no baseline; pass --from <rev>`);
  const paths =
    fromAt >= 0 ? args.filter((_, index) => index !== fromAt && index !== fromAt + 1) : args;
  return [`${from}..HEAD`, ...(paths.length ? ["--", ...paths] : [])];
}

const [command, ...args] = Bun.argv.slice(2);
try {
  switch (command) {
    case "fetch":
      for (const name of pick(args)) fetchSource(name);
      break;
    case "status":
      for (const name of pick(args)) status(name);
      break;
    case "log":
    case "diff": {
      const [name, ...rest] = args;
      if (!name || !(name in sources)) throw new Error(usage);
      const gitArgs = range(name, rest);
      git(
        name,
        command === "log"
          ? ["log", "--format=%h %ad %s", "--date=short", ...gitArgs]
          : ["diff", ...gitArgs],
        true,
      );
      break;
    }
    default:
      console.log(usage);
      process.exit(command ? 1 : 0);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
