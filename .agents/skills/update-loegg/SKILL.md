---
name: update-loegg
description: "Change the loegg skill (skills/loegg/) safely: add, rename, remove, or rewrite an action, mode, util, playbook, or principle; port a feature from pstack, mattpocock, superpowers, hallmark, or another external skill; refresh a vendor/ bundle; check what an external original changed since loegg last took from it; and keep docs/note/loegg-upstream.md and upstream.json current. Use for any edit under skills/loegg/ ('loegg 수정', 'loegg에 액션 추가', 'loegg에 외부 기능 가져오기', 'loegg vendor 갱신', 'loegg 출처 목록 갱신'). Not for running loegg on a task (/loegg) or for editing *-lgnh runner catalogs."
---

# Update loegg

Edit `skills/loegg/` without breaking its dispatch, its self-containment, or its record of what came from outside. For general skill-writing rules (frontmatter, progressive disclosure, validation prompts), also apply [`../skill-authoring/SKILL.md`](../skill-authoring/SKILL.md).

## 1. Know the layout

| Path                        | Role                                                                                                                                                                                 | Invoked                                          |
| :-------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------- |
| `SKILL.md`                  | Entry point: Actions, Non-negotiables, Principles (name and trigger only), Autonomy, Execution Mode & Subagents, Final Workflow Step: Review, Writing the reply, Comments, Playbooks | `/loegg`                                         |
| `worker.md`                 | Rules every subagent and session reads first (principles pointer, acceptance bar, comments); keeps subagents from reading the whole `SKILL.md`                                       | First line of every brief                        |
| `action/<name>/SKILL.md`    | One-shot action; optional `references/`, `vendor/`, `agents/` next to it                                                                                                             | `/loegg <name>` or its situation in `## Actions` |
| `mode/<name>-mode/SKILL.md` | Execution mode (`direct-mode`, `agent-mode`)                                                                                                                                         | Internal only                                    |
| `util/<name>/SKILL.md`      | Shared utility (`arena`, `decision-log`); optional `scripts/`, `references/`                                                                                                         | Internal only                                    |
| `playbooks/<title>.md`      | Full-task workflow, numbered steps copied verbatim into the todolist                                                                                                                 | Matched by `## Playbooks`                        |
| `references/`               | Files the root `SKILL.md` reads (`principles.md`, `report-headings.md`), session role prompts (`roles/`), and per-tool session notes (`orchestration/`)                              | From `SKILL.md`                                  |

Outside the directory:

- `docs/note/loegg-upstream.md`: the only full list of what loegg took from outside.
- `.upstream/` (gitignored, repo root): git clones of the external originals. Never create them under `skills/`: `scripts/deploy.ts` copies all of `skills/loegg/` to `~/.agents/skills/loegg`. A fresh checkout or worktree has none; run `bun run .agents/skills/update-loegg/scripts/upstream.ts fetch`.
- `.agents/skills/update-loegg/upstream.json`: per original, the repo URL and the last original version loegg reflected (`baseline`), plus the version each `vendor/` copy was taken from. Git keeps it; `.upstream/` does not.
- `AGENTS.md` (`## Scope & Boundaries`): the self-containment rule this skill enforces.
- `scripts/deploy.ts` copies `skills/loegg/` to `~/.agents/skills/loegg` (excluding `.claude`), `action/global-setup/agents/claude/*.md` to `~/.claude/agents/`, and `action/global-setup/agents/antigravity/*.md` to `~/.gemini/config/agents/`. A running session loads that deployed copy, so repo edits take effect only after the user runs `bun run deploy`. Never run it yourself unless asked, and verify against the repo files, not the loaded skill text.

## 2. Hold the invariants

- **MUST stay self-contained.** No file under `skills/loegg/` outside `vendor/` may tell the agent to read, run, or link to another runner (`*-lgnh`), its `catalog/`, or any external or global skill. Naming an upstream only as attribution ("upstream pstack `statechart` 0.15.50") is allowed. One exception: loegg may follow the session's own skill for running worker agents when one is present, and must ask the user when none is (`references/orchestration/`). Port instructions into loegg files; copy scripts, data, and license into `action/<name>/vendor/`.
- **NEVER remove `## Autonomy`, `## Writing the reply`, or `## Comments` from `SKILL.md`, and never replace them with a pointer elsewhere.** The user decided that loegg defines these itself.
- **MUST keep `disable-model-invocation: true` in the root `SKILL.md` frontmatter.** loegg runs only when invoked.
- **Write instructions in English.** User-facing language rules live in `## Writing the reply` and `references/report-headings.md`; actions that write documents (`doc`) apply `action/doc/references/korean-writing.md`.
- **Write new paths relative to the current file** (`../../SKILL.md`, `../global-setup/SKILL.md`, `../SKILL.md` from `playbooks/`). Older text in `mode/`, `util/`, and `playbooks/` also uses loegg-root paths (`action/review/SKILL.md`); leave those unless you are editing that line.
- **Keep each sub-file's frontmatter form.** Files ported from pstack carry `name: loegg-<name>`, `disable-model-invocation: true`, and a description ending in "Invoked via `/loegg <name>`"; loegg-native files have none. Give a new action the frontmatter form only when it mirrors a ported sibling.
- **Prefer one file per action.** Add `references/` only for bulky material read at a named step. Most references were folded back into their `SKILL.md` once already (`91e0927`).
- **NEVER instruct writes outside the target repo, or external messages, without confirmation.** Ported text often assumes it may write to the home directory or file tickets; rewrite those steps to ask first.
- **Sweep every reference when you rename or remove anything.** Grep the old name and path across the whole repo before deleting: `scripts/deploy.ts` hard-codes `skills/loegg/action/global-setup/agents/{claude,antigravity}`, `upstream.json` names every `vendor/` path, and this skill's `references/porting.md` names loegg paths.

## 3. Make the change

Find your change type and do every step. Read [`references/history.md`](references/history.md) first when you change structure (layout, dispatch, a cross-cutting concept), to see what earlier changes broke.

### Add an action

1. Write `action/<name>/SKILL.md`: a one-line purpose, the arguments, numbered steps, and the reply shape. Read-only actions say so in their first lines.
2. In `SKILL.md` `## Actions`, add one line. It is the only place the root names the action, and it says both what the action does and the situation that starts it, so keep it to one short clause. Put example phrasings in the action's own file or in `action/help/references/recipes.md`, not here:

   ```markdown
   - `<name>` -> `action/<name>/SKILL.md` (<situation it covers, or what it does>).
   ```

3. If the action must never start on the agent's own judgment, begin the parenthesis with `**explicit only**;` (as `reframe` and `statechart` do). Write any exception to that rule in the same line (as `sharpen` does).
4. If the action delegates, name a role from `### Subagent or Session` in `SKILL.md`: `scout` or `analyst` runs as a subagent, every other role as a new session. For a new session role, add `references/roles/<role>.md` and its default models in `action/global-setup/SKILL.md`. Do not add subagent templates for it.
5. In `action/help/SKILL.md`, add a Directly Callable Actions entry. Add a prompt to `action/help/references/recipes.md` when users need an example.
6. Add a row to `docs/note/loegg-upstream.md` (section 4).
7. Update `README.md`'s loegg line only if the action belongs in that short headline list.

### Add a playbook

1. Write `playbooks/<title>.md`: a bold first line naming what the agent owns, then numbered steps. Cite principles and actions the way the existing playbooks do:

   ```markdown
   Be scientific (**Fix Root Causes** in `../SKILL.md`).
   Seed them with `../action/why/SKILL.md` (`why`).
   ```

2. Add it to `SKILL.md` `## Playbooks` and to `action/help/SKILL.md` Playbooks.
3. Add a row to the upstream note.

### Add a util or mode

1. Write `util/<name>/SKILL.md` or `mode/<name>-mode/SKILL.md`.
2. Reference it from `SKILL.md`: a Non-negotiables trigger for a util (or the section that owns it, as `### Heavy Multi-Agent Escalation` owns `arena`), `## Execution Mode & Subagents` for a mode. List it in `action/help/SKILL.md`.
3. Add a util row to the upstream note.

### Add or rename a principle

1. Edit both places under the matching group (Core, Architecture, Verification, Delegation, Meta): `SKILL.md` `## Principles` holds `**<Name>.** <When it triggers>.`, and `references/principles.md` holds the full `**<Name>.** <When it triggers>. <What it requires>.` The check script fails when the two name lists differ.
2. Playbooks and actions cite principles by exact name. Grep the old name in `skills/loegg` and update every citation.

### Rename or remove anything

1. Grep the old name and path across the whole repo (`rg -n --hidden -g '!.git' -g '!node_modules' '<old>'`), including bare-word mentions in `action/help/references/recipes.md`, `README.md`, and the global-setup role table. The check script sees only path-shaped references.
2. Delete or rewrite every hit in the same change. A removed playbook or concept that is still named elsewhere sends the agent to a file that no longer exists.
3. Remove or move the row in the upstream note.

### Port a feature from an external skill

Read [`references/porting.md`](references/porting.md) and follow it. It has the concept mapping from pstack to loegg and the steps for instructions and for `vendor/` code. Fetch the original into `.upstream/` first, and record the original commit you ported from in `upstream.json` when you finish.

### Refresh a vendor/ bundle

Follow the "Refresh a vendor/ bundle" section of [`references/porting.md`](references/porting.md). Updating `.upstream/` never updates loegg's copy; the refresh is its own step.

### Refresh a ported instruction file

Ported files record no upstream version; the version is in `upstream.json`. To see what the original changed since loegg last took from it:

1. `bun run .agents/skills/update-loegg/scripts/upstream.ts fetch <name>`, then `status <name>`: current version, commits and files changed since the baseline, per source, per exception, and per `vendor/`.
2. `upstream.ts log <name> <path>` and `upstream.ts diff <name> <path>` show the commits and patch for one skill since the baseline (`<path>` is a path in the original, for example `skills/how`). For a file listed under `exceptions` (or a source with no baseline), pass `--from <rev>` with that exception's commit.
3. Port only the changes loegg needs, following `references/porting.md`.
4. Move the baseline: set `baseline.commit` and `baseline.version` in `upstream.json` to the original commit you ported from (use `status`'s head, or the commit you read), keep `basis` true for the new value, and update the note's baseline table. Move it only when every changed file under the source that loegg ports was reviewed; otherwise add an `exceptions` entry for what was not, so the baseline never claims more than was read. A source with `baseline: null` has none to move: set one only from a commit you actually ported from.

## 4. Keep the upstream note current

`docs/note/loegg-upstream.md` follows loegg's `doc` note template and `action/doc/references/korean-writing.md` (Korean, plain `~다` register). Edit it in the same change as the loegg edit:

- **vendor copy** table: path, source, version and commit, and what changed (`원본 그대로`, or which files were dropped). Keep `vendors` in `upstream.json` the same.
- **baseline** table (under ported instructions): original, version, commit, and how it was established. Keep `sources.<name>.baseline` in `upstream.json` the same; `check.ts` fails when the note lacks a baseline commit.
- **ported instructions** table: loegg path, source skill, and degree:
  - `이식`: source structure kept; references rewritten to loegg.
  - `축약`: source structure kept; sections dropped.
  - `재작성`: same job; most text new.
  - `재구성`: pieces of one or more sources reorganized into loegg's own structure.
  - `병합`: merged into an existing loegg file (name both in the row).
- **self-written** list: loegg-native files.
- Update the check date in `## Context / Situation`.

Find the source of an unrecorded file with `git log --diff-filter=A --follow --format='%h %ad %s' -- <path>`, then compare it with the candidate original in `.upstream/` (`upstream.ts log|diff`, or `git -C .upstream/<name> show <commit>:<path>`). Label the degree as inference when you judged it from overlap, not from a line-by-line diff.

## 5. Verify

1. Run `bun run .agents/skills/update-loegg/scripts/check.ts`. It checks:
   - self-containment (the `AGENTS.md` grep);
   - leftover source concepts (`poteto-mode`, `unslop`, `setup-pstack`, and similar);
   - that every action has a line in `## Actions`, and that every action, util, mode, and playbook is listed in `SKILL.md` and `action/help/SKILL.md`;
   - that path-shaped loegg references resolve;
   - that the upstream note covers every action, util, playbook, and `vendor/`, and that every `vendor/` has a license and an upstream line;
   - that `upstream.json` lists every `vendor/`, and that the note names every baseline and vendor commit.

   Fix each finding as its `fix:` line says, then rerun until it passes. It does not check bare-word mentions, frontmatter, or the global-setup role table; review those by hand.

2. Run `bun run check` and fix every error. It runs `oxlint --fix` and `oxfmt` over the whole repo, so run `git status` before and after and make sure it rewrote only what you expect. If oxfmt reports `Operation not permitted` under `.agents/skills/`, a sandbox blocks writes there; rerun outside it with the user's approval.
3. Reread your diff once: remove phase comments, dead text, and duplicated rules. Then read `skills/loegg/action/review/SKILL.md` and review the change read-only.
4. When you changed the check itself, prove it still fails: add a throwaway action with a dead path and no registration, run the check, confirm each check reports it, and delete the throwaway.

## Report

List the files changed, the registration surfaces touched, the upstream-note rows added or changed, the check output, and whether `bun run deploy` is still needed for the change to take effect.
