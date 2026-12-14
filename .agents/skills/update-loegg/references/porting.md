# Porting into loegg

## Port instructions

1. Run `bun run .agents/skills/update-loegg/scripts/upstream.ts fetch <name>` and read the source in `.upstream/<name>/`. Note its commit (`git -C .upstream/<name> rev-parse HEAD`). Reading the original to port is fine; the ported file must not point back at it.
2. Decide where it goes. If an existing action or util already does the job (check `skills/loegg/action/help/SKILL.md`), extend that file and record the row as `병합`. Add a new action only when users need a separate command for it. Drop setup, telemetry, fleet, CI, and harness-specific parts that loegg does not use.
3. Rewrite every reference to a skill, playbook, config, or tool that does not exist in loegg, using the mapping below. A reference with no loegg equivalent is deleted, not kept as a dead path.
4. Rewrite steps that write outside the target repo (home directory, global skill dirs) or send external messages so that they ask first.
5. Match loegg form: English, file-relative paths, the frontmatter rule in `../SKILL.md` section 2, and loegg's report rules (`## Writing the reply`) instead of the source's own reply style.
6. Register the result per `../SKILL.md` section 3 and add its row to `docs/note/loegg-upstream.md`.
7. Record the commit from step 1: for a new source, add it to `../upstream.json` (`repo`, `version`, `baseline`); for a known one, move its baseline or add an `exceptions` entry per `../SKILL.md` ("Refresh a ported instruction file"). Update the note's baseline table.

### Concept mapping

| Source concept                                                                 | loegg equivalent                                                                                                |
| :----------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| pstack `poteto-mode` (entry point, subagent rules)                             | `SKILL.md` `## Execution Mode & Subagents`, `action/global-setup/SKILL.md`                                      |
| pstack `poteto-mode/worker.md`                                                 | `worker.md`                                                                                                     |
| pstack `principle-<name>` leaf skills                                          | The entry of that name in `references/principles.md` (trigger also in `SKILL.md` `## Principles`)               |
| pstack `encode-lessons-in-structure`                                           | `**Encode Lessons in Structure**` in `references/principles.md`; `action/correct/SKILL.md` for a repo-wide pass |
| pstack `unslop` (reply prose)                                                  | `SKILL.md` `## Writing the reply`                                                                               |
| pstack `no-comments`                                                           | `SKILL.md` `## Comments`                                                                                        |
| pstack `in-your-own-words`                                                     | Restate the goal directly (first Non-negotiables trigger); `action/grill/SKILL.md` for open decisions           |
| pstack `arena` phases                                                          | `util/arena/SKILL.md` Phase 1-5                                                                                 |
| pstack `show-me-your-work` (decision log, `log.sh`)                            | `util/decision-log/SKILL.md`                                                                                    |
| pstack `session-pickup` playbook                                               | `action/recall/SKILL.md` `## Session pickup`                                                                    |
| pstack `setup-pstack` / `pstack-models` model IDs, `~/.agents/loegg/models.md` | Harness agent roles per `action/global-setup/SKILL.md`; no per-call model strings                               |
| Cursor `Task` subagent spawns                                                  | The harness's subagent tool, following `## Subagent Rules`                                                      |
| Image or diagram generation tools                                              | `action/show-me/SKILL.md` (inline views or Archify)                                                             |
| `docs/story/*/STORY.md`                                                        | `INTENT.md` / `PLAN.md` / `REVIEW.md` per `action/doc/SKILL.md`                                                 |

`~/.agents/loegg/models.md` is legacy: `action/global-setup/SKILL.md` says not to use it, but `util/arena`, `util/decision-log`, and several actions still name it. Do not copy new references to it; map them to harness roles.

## Port code (vendor/)

1. Copy the scripts and data the feature needs, unmodified, into `action/<name>/vendor/`. Copy the upstream `LICENSE` (and `NOTICE` if present) into the same directory.
2. Drop only what loegg never runs (tests, other-harness agent files) and record each drop.
3. In the action's `SKILL.md`, where it introduces `vendor/`, write: `(upstream <name> <version> @ <commit>, copied unmodified except ...)`. Take version and commit from `.upstream/<name>` (the commit you copied from), never from memory.
4. Point the action at its own copy (`vendor/...` next to the file). Never resolve the tool from `skill://`, `~/.agents`, `~/.claude`, or a global install.
5. Add the row to the vendor table in `docs/note/loegg-upstream.md` and the entry to `vendors` in `../upstream.json` (`path`, `source`, `commit`, `version`, `scope` = the original's paths the copy came from, `basis` = how you verified it).
6. `.oxlintrc.json` and `.oxfmtrc.json` already ignore `skills/**/vendor/**`, so vendor code keeps upstream formatting.

## Refresh a vendor/ bundle

Refresh only when the user asks. First `upstream.ts fetch <name>` and `upstream.ts status <name>`; the vendor line shows how many commits touched its `scope` since the copy. After each refresh, compare against the source (`diff -r` or `cmp` as below), update the version and commit in the action's `SKILL.md`, the vendor table row, and the `vendors` entry in `../upstream.json`, then run the checks in `../SKILL.md` section 5.

| Bundle                      | Source                                         | Refresh                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| :-------------------------- | :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `action/archify/vendor/`    | `tt-a1i/archify` `archify.zip`                 | Pick a release tag in `.upstream/archify` (`git tag`). Extract its archive into `.upstream/scratch/` (`git -C .upstream/archify show <tag>:archify.zip > .upstream/scratch/a.zip && unzip -q .upstream/scratch/a.zip -d .upstream/scratch`), replace `vendor/` with `.upstream/scratch/archify/`, confirm with `diff -r`, and delete `.upstream/scratch/`. Version: `vendor/package.json`; commit: `git -C .upstream/archify rev-parse <tag>^{commit}`. |
| `action/statechart/vendor/` | pstack `statechart`                            | Export the original: `git -C .upstream/pstack archive <commit> skills/statechart`, extract into `.upstream/scratch/`, copy into `vendor/` without `scripts/test/` (and any other-harness `agents/`), and keep `vendor/LICENSE` (the skill ships none). Confirm with `diff -r`; only the dropped paths and `LICENSE` may differ. Version: `plugin.json` at that commit; the mirror's commit message names the Cursor commit.                             |
| `action/ui-audit/vendor/`   | Hallmark `scripts/sloplint.mjs`, `photos.json` | Write both files with `git -C .upstream/hallmark show <commit>:skills/hallmark/scripts/<file> > vendor/<file>` and confirm with `cmp` against the same blobs. Version: `version:` in `skills/hallmark/SKILL.md` at that commit.                                                                                                                                                                                                                         |

Read `vendor/` content with `git show` or `git archive` at the commit you record, never from the working tree, which sits on the latest commit.
