# Porting into loegg

## Port instructions

1. Read the source in the catalog (`skills/dev-lgnh/catalog/<group>/<skill>/`). Reading the catalog to port is fine; the ported file must not point back at it.
2. Decide where it goes. If an existing action or util already does the job (check `skills/loegg/action/help/SKILL.md`), extend that file and record the row as `병합`. Add a new action only when users need a separate command for it. Drop setup, telemetry, fleet, CI, and harness-specific parts that loegg does not use.
3. Rewrite every reference to a skill, playbook, config, or tool that does not exist in loegg, using the mapping below. A reference with no loegg equivalent is deleted, not kept as a dead path.
4. Rewrite steps that write outside the target repo (home directory, global skill dirs) or send external messages so that they ask first.
5. Match loegg form: English, file-relative paths, the frontmatter rule in `../SKILL.md` section 2, and loegg's report rules (`## Writing the reply`) instead of the source's own reply style.
6. Register the result per `../SKILL.md` section 3 and add its row to `docs/note/loegg-upstream.md`.

### Concept mapping

| Source concept                                                                 | loegg equivalent                                                                                      |
| :----------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| pstack `poteto-mode` (entry point, subagent rules)                             | `SKILL.md` `## Execution Mode & Subagents`, `action/global-setup/SKILL.md`                            |
| pstack `principle-<name>` leaf skills                                          | The entry of that name in `SKILL.md` `## Principles`                                                  |
| pstack `encode-lessons-in-structure`                                           | `**Encode Lessons in Structure**` in `## Principles`; `action/correct/SKILL.md` for a repo-wide pass  |
| pstack `unslop` (reply prose)                                                  | `SKILL.md` `## Writing the reply`                                                                     |
| pstack `no-comments`                                                           | `SKILL.md` `## Comments`                                                                              |
| pstack `in-your-own-words`                                                     | Restate the goal directly (first Non-negotiables trigger); `action/grill/SKILL.md` for open decisions |
| pstack `arena` phases                                                          | `util/arena/SKILL.md` Phase 1-5                                                                       |
| pstack `show-me-your-work` (decision log, `log.sh`)                            | `util/decision-log/SKILL.md`                                                                          |
| pstack `session-pickup` playbook                                               | `action/recall/SKILL.md` `## Session pickup`                                                          |
| pstack `setup-pstack` / `pstack-models` model IDs, `~/.agents/loegg/models.md` | Harness agent roles per `action/global-setup/SKILL.md`; no per-call model strings                     |
| Cursor `Task` subagent spawns                                                  | The harness's subagent tool, following `## Subagent Rules`                                            |
| Image or diagram generation tools                                              | `action/show-me/SKILL.md` (inline views or Archify)                                                   |
| `docs/story/*/STORY.md`                                                        | `INTENT.md` / `PLAN.md` / `REVIEW.md` per `action/doc/SKILL.md`                                       |

`~/.agents/loegg/models.md` is legacy: `action/global-setup/SKILL.md` says not to use it, but `util/arena`, `util/decision-log`, and several actions still name it. Do not copy new references to it; map them to harness roles.

## Port code (vendor/)

1. Copy the scripts and data the feature needs, unmodified, into `action/<name>/vendor/`. Copy the upstream `LICENSE` (and `NOTICE` if present) into the same directory.
2. Drop only what loegg never runs (tests, other-harness agent files) and record each drop.
3. In the action's `SKILL.md`, where it introduces `vendor/`, write: `(upstream <name> <version> @ <commit>, copied unmodified except ...)`. Omit the commit when the source has none (archify and Hallmark ship versions only). Never guess a version or commit.
4. Point the action at its own copy (`vendor/...` next to the file). Never resolve the tool from `skill://`, `~/.agents`, `~/.claude`, or a global install.
5. Add the row to the vendor table in `docs/note/loegg-upstream.md`. If the source is installed through `skills-lock.json` (archify), update its `skillPath`.
6. `.oxlintrc.json` and `.oxfmtrc.json` already ignore `skills/**/vendor/**`, so vendor code keeps upstream formatting.

## Refresh a vendor/ bundle

Refresh only when the user asks. After each refresh, run `diff -rq` against the source, update the version line in the action's `SKILL.md` and the vendor table row, then run the checks in `../SKILL.md` section 5.

| Bundle                      | Source                                         | Refresh                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| :-------------------------- | :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action/archify/vendor/`    | `archify.si`                                   | Run the command in `skills/loegg/action/archify/SKILL.md` step 1 from a scratch directory inside the repo, replace `vendor/` with the result, update `skills-lock.json`. Version: `vendor/package.json`.                                                                                                                                                                                                                                                                                     |
| `action/statechart/vendor/` | pstack `statechart`                            | Do not copy from the catalog: oxfmt reformats catalog files, so the copy would no longer be unmodified. Fetch pristine files with `npx --yes skills add backnotprop/pstack --skill statechart -y --copy` from a scratch directory inside the repo, copy them into `vendor/` without `scripts/test/` (and any other-harness `agents/`), and keep `vendor/LICENSE` (the skill ships none). Neither the catalog nor `vendor/` records the version and commit; read them from the upstream repo. |
| `action/ui-audit/vendor/`   | Hallmark `scripts/sloplint.mjs`, `photos.json` | Copy both files from the hallmark catalog and confirm with `cmp`. Version: `version:` in the hallmark `SKILL.md` frontmatter.                                                                                                                                                                                                                                                                                                                                                                |

Catalog copies are reformatted by oxfmt while `vendor/` is not, so a diff against the catalog always lists some files (even with `-wB`). Read each `diff -wB` hunk to confirm that only formatting differs before calling a bundle current. The Hallmark catalog is excluded from oxfmt, so `cmp` works there.
