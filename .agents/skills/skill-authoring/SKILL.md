---
name: skill-authoring
description: "Write, restructure, or review an agent skill (SKILL.md frontmatter and body, scripts/, references/, assets/) so agents load it at the right time and follow it without guessing, then validate it with LLM prompts. Use when creating a new skill, splitting a bloated SKILL.md, fixing a skill that triggers wrongly, or reviewing a skill draft ('스킬 만들어줘', '스킬 작성', '스킬 검토해줘'). For edits under skills/loegg/, use update-loegg, which applies these rules plus loegg's own conventions. Not for installing or updating upstream skills (use import-external-skills)."
---

# Skill Authoring

Adapted from the external article "Best Practices for Creating Agent Skills", kept in this repo as `docs/skill-best-practice.md` until 2026-12-03 (recover it with `git show 5c30058:docs/skill-best-practice.md`). The article points to [Claude's skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) for full documentation and to [skillgrade](https://github.com/mgechev/skillgrade) for evals.

## 1. Place the skill

Pick the home before writing anything:

| What it is                               | Where it lives                                                                                                                                           | Register it in                                                                |
| :--------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| A workflow under an existing runner      | `skills/<runner>/catalog/<name>.md`, or `catalog/<group>/INDEX.md` for a vendored group                                                                  | The runner's `SKILL.md` matcher table; `commands/qwe.md` if `/qwe` exposes it |
| A loegg action, mode, util, or playbook  | `skills/loegg/`                                                                                                                                          | Follow [`../update-loegg/SKILL.md`](../update-loegg/SKILL.md)                 |
| A tool for maintaining this repo only    | `.agents/skills/<name>/SKILL.md` (`.claude/skills` links here)                                                                                           | Nothing; it is not deployed                                                   |
| An upstream skill for a `*-lgnh` catalog | Import with [`../import-external-skills/SKILL.md`](../import-external-skills/SKILL.md)                                                                   | `skills-lock.json`                                                            |
| An upstream feature for loegg            | Fetch the original into `.upstream/` with `../update-loegg/scripts/upstream.ts`, then port it per [`../update-loegg/SKILL.md`](../update-loegg/SKILL.md) | `.agents/skills/update-loegg/upstream.json`                                   |

`scripts/deploy.ts` copies only the runners listed in `.claude-plugin/plugin.json` to `~/.agents/skills/`. Do not run it unless the user asks: it writes outside the repo.

## 2. Lay out the directory

```
skill-name/
├── SKILL.md       # Required: frontmatter + core procedure (<500 lines)
├── scripts/       # Tiny single-purpose CLIs for fragile or repetitive steps
├── references/    # Bulky context read on demand (schemas, cheatsheets, mappings)
└── assets/        # Templates or static files copied into output
```

- Keep `SKILL.md` as navigation plus the main procedure. Move bulk into `references/` or `assets/`.
- Keep supporting files one level deep (`references/schema.md`, not `references/db/v1/schema.md`).
- Do not create `README.md`, `CHANGELOG.md`, or installation guides inside a skill. Agents do not need them and they cost tokens.
- Delete any instruction for something the agent already does reliably without it.
- Keep long-lived library code out of skills. Ship only small scripts.

## 3. Write the frontmatter

The agent sees only `name` and `description` before it decides to load a skill.

- `name`: 1-64 characters, lowercase letters, digits, and single hyphens. For a top-level skill it must equal the directory name. Internal files of a runner (catalog entries, loegg's `action/<name>/SKILL.md`) are not standalone skills; follow that runner's convention.
- `description`: at most 1,024 characters, third person. State what the skill does, when to use it, and when not to (negative triggers). Include the phrases users actually type, Korean included.
  - Bad: `"React skills."`
  - Good: `"Creates and builds React components using Tailwind CSS. Use when the user wants to update component styles or UI logic. Don't use it for Vue, Svelte, or vanilla CSS projects."`
- Add `disable-model-invocation: true` when the skill must run only on explicit invocation. All runners in `skills/` except `brain-lgnh` (`false`) use it.

## 4. Write the body

- Write the workflow as numbered steps in execution order. Spell out each branch: "If you need source maps, run `ng build --source-map`. Otherwise, skip to step 3."
- Write commands to the agent in the imperative ("Run", "Read", "Extract"), not "I will" or "you should".
- Tell the agent exactly when to read each supporting file ("Read `references/auth-flow.md` before step 3"). It does not see a file until told to.
- Show the output shape with a template in `assets/` or a fenced block instead of describing it in prose.
- Use one term per concept, and the most specific term native to the domain (in Angular, "template", not "html" or "view").
- Write paths relative to the file, with forward slashes.

## 5. Bundle scripts for fragile or repetitive work

- When the agent would otherwise rewrite parsing, querying, or validation logic on every run, give it a tested script instead.
- Make every failure print a message that names the fix, and exit non-zero. The agent decides from stdout and stderr alone.
- In this repo, write scripts in TypeScript for Bun and run them with `bun run <path>`. `tsconfig.json` includes only `.agents/**/*`, so `bun run check` type-checks scripts under `.agents/skills/` but not under `skills/`.

## 6. Compose skills

A router skill dispatches to sub-files by keyword. This repo's runners (`skills/<runner>/SKILL.md` plus `catalog/`) and loegg's `## Actions` section follow this pattern. Map each keyword to exactly one file path and tell the agent to read that file directly.

```markdown
## Build targets

### Client

To build the client into a deployable binary, read `client/SKILL.md`.
```

## 7. Validate

Read [`references/validation-prompts.md`](references/validation-prompts.md) and run its four checks in order: Discovery, Logic, Edge cases, Architecture refinement. For a lasting eval suite, see [SkillsBench](https://arxiv.org/abs/2602.12670) for ideas and skillgrade for tooling.

1. Run each prompt in a fresh subagent that has no context from the authoring session. Give it only what the prompt contains.
2. Fix the skill after each check and rerun the failed check until it passes.
3. Prompt a fresh agent with a task that should trigger the skill and read which skill it loads and why.
4. Run `bun run check` and fix every error.

## Report

List the skill path, every registration edit, and each validation check with its result (passed, fixed, or still open).
