import { existsSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const repoRoot = join(import.meta.dir, "../../../..");
const loeggRoot = join(repoRoot, "skills/loegg");
const upstreamNote = join(repoRoot, "docs/note/loegg-upstream.md");

type Finding = { file: string; problem: string; fix: string };
const findingsByCheck = new Map<string, Finding[]>();

function report(check: string, file: string, problem: string, fix: string) {
  const list = findingsByCheck.get(check) ?? [];
  list.push({ file: relative(repoRoot, file), problem, fix });
  findingsByCheck.set(check, list);
}

const isOutsideLoeggOwnText = (path: string) =>
  path.split("/").some((segment) => segment === "vendor" || segment === ".claude");

async function listFiles(pattern: string): Promise<string[]> {
  const glob = new Bun.Glob(pattern);
  const paths = await Array.fromAsync(glob.scan({ cwd: loeggRoot, dot: true, onlyFiles: true }));
  return paths.filter((path) => !isOutsideLoeggOwnText(path)).sort();
}

const subdirectories = (dir: string) =>
  readdirSync(join(loeggRoot, dir), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

const playbookFiles = () =>
  readdirSync(join(loeggRoot, "playbooks"))
    .filter((name) => name.endsWith(".md"))
    .sort();

const read = (path: string) => Bun.file(path).text();

async function checkSelfContainment() {
  const forbidden = /-lgnh|catalog\//;
  for (const path of await listFiles("**/*")) {
    const lines = (await read(join(loeggRoot, path))).split("\n");
    lines.forEach((line, index) => {
      if (!forbidden.test(line)) return;
      report(
        "self-containment",
        join(loeggRoot, path),
        `line ${index + 1} names another runner or catalog: ${line.trim().slice(0, 120)}`,
        "Port the needed text into loegg, or copy scripts and data into a vendor/ directory next to the action.",
      );
    });
  }
}

const portedLeftover =
  /poteto|pstack-models|setup-pstack|show-me-your-work|in-your-own-words|unslop|generalPurpose/;

async function checkPortedLeftovers() {
  for (const path of await listFiles("**/*.md")) {
    const lines = (await read(join(loeggRoot, path))).split("\n");
    lines.forEach((line, index) => {
      const term = portedLeftover.exec(line)?.[0];
      if (!term) return;
      report(
        "ported-leftover",
        join(loeggRoot, path),
        `line ${index + 1} still names the source concept "${term}"`,
        "Rewrite it to the loegg equivalent in .agents/skills/update-loegg/references/porting.md (Concept mapping), or delete it.",
      );
    });
  }
}

async function checkRegistration() {
  const rootSkillPath = join(loeggRoot, "SKILL.md");
  const helpPath = join(loeggRoot, "action/help/SKILL.md");
  const rootSkill = await read(rootSkillPath);
  const help = await read(helpPath);

  for (const action of subdirectories("action")) {
    const dispatchLine = new RegExp(
      "^\\s*- `" + action + "`[^\\n]*-> `action/" + action + "/SKILL\\.md`",
      "m",
    );
    if (!dispatchLine.test(rootSkill)) {
      report(
        "registration",
        rootSkillPath,
        `action "${action}" has no line in ## Actions`,
        `Add a "- \`${action}\` -> \`action/${action}/SKILL.md\` (...)" line to the action list in ## Actions.`,
      );
    }
    const helpEntry = new RegExp("`(\\.\\./)?" + action + "/SKILL\\.md`");
    if (!helpEntry.test(help)) {
      report(
        "registration",
        helpPath,
        `action "${action}" is missing from Directly Callable Actions`,
        `Add "- **${action}** (${action}/SKILL.md): ..." to the actions list, with backticks as in the other entries.`,
      );
    }
  }

  for (const util of subdirectories("util")) {
    if (!rootSkill.includes(`util/${util}/SKILL.md`)) {
      report(
        "registration",
        rootSkillPath,
        `util "${util}" is never referenced`,
        "Reference it from a Non-negotiables trigger or the section that owns it, or delete the util.",
      );
    }
    if (!help.includes(`../../util/${util}/SKILL.md`)) {
      report(
        "registration",
        helpPath,
        `util "${util}" is missing from Execution Utilities`,
        `Add an entry pointing at ../../util/${util}/SKILL.md.`,
      );
    }
  }

  for (const mode of subdirectories("mode")) {
    if (!rootSkill.includes(`mode/${mode}/SKILL.md`)) {
      report(
        "registration",
        rootSkillPath,
        `mode "${mode}" is never referenced`,
        "Reference it under Execution Mode & Subagents, or delete it.",
      );
    }
    if (!help.includes(`../../mode/${mode}/SKILL.md`)) {
      report(
        "registration",
        helpPath,
        `mode "${mode}" is missing from How loegg works`,
        `Add an entry pointing at ../../mode/${mode}/SKILL.md.`,
      );
    }
  }

  for (const playbook of playbookFiles()) {
    if (!rootSkill.includes(`playbooks/${playbook}`)) {
      report(
        "registration",
        rootSkillPath,
        `playbook "${playbook}" is missing from ## Playbooks`,
        `Add "- **<Title>.** <when it fits> (playbooks/${playbook})." with backticks around the path.`,
      );
    }
    if (!help.includes(`../../playbooks/${playbook}`)) {
      report(
        "registration",
        helpPath,
        `playbook "${playbook}" is missing from Playbooks`,
        `Add an entry pointing at ../../playbooks/${playbook}.`,
      );
    }
  }
}

const pathToken = /`([^`\s]+)`|\]\(([^)\s]+)\)/g;
const loeggPathShape =
  /^(\.\.\/|(\.\/)?(action|mode|util|playbooks|references|vendor)\/)|(^|\/)SKILL\.md$/;
const placeholder = /[<>*{}$~]|^(https?:|\/)/;

async function checkPathReferences() {
  for (const path of await listFiles("**/*.md")) {
    const file = join(loeggRoot, path);
    const fileDir = dirname(file);
    for (const match of (await read(file)).matchAll(pathToken)) {
      const token = (match[1] ?? match[2] ?? "").replace(/#.*$/, "");
      if (!token || placeholder.test(token) || !loeggPathShape.test(token)) continue;
      const bases = token.startsWith("../")
        ? [fileDir]
        : [fileDir, dirname(fileDir), loeggRoot, join(fileDir, "vendor")];
      if (bases.some((base) => existsSync(join(base, token)))) continue;
      report(
        "path-reference",
        file,
        `"${token}" does not resolve to a loegg file`,
        "Point it at an existing loegg file (write new paths relative to this file), or delete the reference.",
      );
    }
  }
}

async function checkUpstreamNote() {
  if (!existsSync(upstreamNote)) {
    report(
      "upstream-note",
      upstreamNote,
      "the upstream note is missing",
      "Recreate docs/note/loegg-upstream.md from git history.",
    );
    return;
  }
  const note = await read(upstreamNote);
  const entries = [
    ...subdirectories("action").map((name) => `action/${name}`),
    ...subdirectories("util").map((name) => `util/${name}`),
  ];
  for (const entry of entries) {
    if (!note.includes("`" + entry + "/") && !note.includes("`" + entry + "`")) {
      report(
        "upstream-note",
        upstreamNote,
        `"${entry}" has no row`,
        "Add it to the vendor, ported, or self-written section with its source.",
      );
    }
  }
  for (const playbook of playbookFiles()) {
    const stem = playbook.replace(/\.md$/, "");
    if (!note.includes(`playbooks/${playbook}`) && !note.includes("`" + stem + "`")) {
      report(
        "upstream-note",
        upstreamNote,
        `playbook "${playbook}" has no row`,
        "Add it to the ported or self-written section with its source.",
      );
    }
  }
  for (const action of subdirectories("action")) {
    const vendorDir = join(loeggRoot, "action", action, "vendor");
    if (!existsSync(vendorDir)) continue;
    const actionSkill = join(loeggRoot, "action", action, "SKILL.md");
    if (!note.includes(`action/${action}/vendor/`)) {
      report(
        "upstream-note",
        upstreamNote,
        `"action/${action}/vendor/" is missing from the vendor table`,
        "Add its source, version, and what was changed or dropped.",
      );
    }
    if (!readdirSync(vendorDir).some((name) => /^(LICENSE|COPYING|NOTICE)/i.test(name))) {
      report(
        "upstream-note",
        vendorDir,
        "the vendor copy has no license file",
        "Copy the upstream LICENSE into this vendor/ directory.",
      );
    }
    if (!/upstream/i.test(await read(actionSkill))) {
      report(
        "upstream-note",
        actionSkill,
        "the action does not record its upstream source",
        'Write "(upstream <name> <version> @ <commit>, copied unmodified except ...)" where it introduces vendor/.',
      );
    }
  }
}

const principleName = /^- \*\*([^*]+?)\.\*\*/gm;

async function checkPrinciples() {
  const rootSkillPath = join(loeggRoot, "SKILL.md");
  const fullPath = join(loeggRoot, "references/principles.md");
  const section =
    (await read(rootSkillPath)).split("\n## Principles\n")[1]?.split("\n## ")[0] ?? "";
  const indexed = new Set([...section.matchAll(principleName)].map((match) => match[1]));
  const full = new Set(
    [...(await read(fullPath)).matchAll(principleName)].map((match) => match[1]),
  );
  for (const name of indexed) {
    if (!full.has(name)) {
      report(
        "principles",
        fullPath,
        `"${name}" is in SKILL.md ## Principles but has no full rule`,
        "Add its full entry under the same group.",
      );
    }
  }
  for (const name of full) {
    if (!indexed.has(name)) {
      report(
        "principles",
        rootSkillPath,
        `"${name}" has a full rule but no entry in ## Principles`,
        "Add its name and trigger, or delete the full rule.",
      );
    }
  }
}

type Manifest = {
  sources: Record<string, { baseline: { commit: string } | null }>;
  vendors: { path: string; commit: string }[];
};

async function checkUpstreamManifest() {
  const manifestPath = join(repoRoot, ".agents/skills/update-loegg/upstream.json");
  const manifest: Manifest = await Bun.file(manifestPath).json();
  const listed = new Set(manifest.vendors.map((vendor) => vendor.path));

  for (const action of subdirectories("action")) {
    const vendorPath = `skills/loegg/action/${action}/vendor`;
    if (existsSync(join(repoRoot, vendorPath)) && !listed.has(vendorPath)) {
      report(
        "upstream-manifest",
        manifestPath,
        `"${vendorPath}" is not in vendors`,
        "Add its source, commit, version, scope, and basis (references/porting.md, Port code).",
      );
    }
  }
  for (const { path } of manifest.vendors) {
    if (!existsSync(join(repoRoot, path))) {
      report(
        "upstream-manifest",
        manifestPath,
        `vendors lists "${path}", which does not exist`,
        "Remove the entry.",
      );
    }
  }

  if (!existsSync(upstreamNote)) return;
  const note = await read(upstreamNote);
  const commits = [
    ...Object.entries(manifest.sources).map(
      ([name, source]) => [`source "${name}" baseline`, source.baseline?.commit] as const,
    ),
    ...manifest.vendors.map((vendor) => [`vendor "${vendor.path}"`, vendor.commit] as const),
  ];
  for (const [label, commit] of commits) {
    if (commit && !note.includes(commit.slice(0, 7))) {
      report(
        "upstream-manifest",
        upstreamNote,
        `${label} commit ${commit.slice(0, 7)} is not in the note`,
        "Write the commit in the vendor table or baseline table so the note and upstream.json agree.",
      );
    }
  }
}

await checkSelfContainment();
await checkPortedLeftovers();
await checkRegistration();
await checkPrinciples();
await checkPathReferences();
await checkUpstreamNote();
await checkUpstreamManifest();

if (findingsByCheck.size === 0) {
  console.log(
    "loegg check passed: self-containment, ported leftovers, registration, principles, path references, upstream note, upstream manifest.",
  );
} else {
  for (const [check, findings] of findingsByCheck) {
    console.log(`\n[${check}] ${findings.length} finding(s)`);
    for (const { file, problem, fix } of findings)
      console.log(`- ${file}: ${problem}\n  fix: ${fix}`);
  }
  process.exit(1);
}
