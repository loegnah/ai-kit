# Doc Doctor

Diagnose a project's existing docs against the [`../doc/SKILL.md`](../doc/SKILL.md) taxonomy, propose a migration plan, and apply it once approved. Run with `/loegg doc-doctor [path]` (also `docs-doctor`). Steps 1–2 are read-only. Other workflows only suggest this action when they see a symptom below; they never move docs on their own judgment.

## Symptoms

Each one is a finding:

- No `docs/INDEX.md` and no project-kept index, index rows that do not match the files on disk, or a `## Story` table missing the `Started` / `Updated` columns or out of sync with each story's dates.
- A legacy `docs/story/INDEX.md`.
- A folder or loose file under `docs/` that maps to no target (`docs/reference/`, `docs/misc/`, a doc in `docs/` root other than `INDEX.md`, `GLOSSARY.md`, or `README.md`).
- A doc whose content belongs to another target: a how-to in `note/`, MUST/NEVER rules inside a design doc, a dated work log in `note/`.
- Story files outside a story folder (`docs/story/<date>-x.md`), a story folder missing a `YYMMDD-` start-date prefix (including non-`YYMMDD` prefixes like `YYYY-MM-DD-`), or one effort split across several story folders.
- Two docs on the same topic, or glossary entries kept outside `docs/GLOSSARY.md`.
- Project docs outside `docs/` (`ARCHITECTURE.md`, `NOTES.md` at the root). Files that tools or hosts expect stay where they are: `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `LICENSE`, `AGENTS.md`, `CLAUDE.md`.

A folder with an equivalent name (`docs/architecture/` for `docs/design/`) is not a finding. List its rename as optional, kept by default.

## Steps

1. **Survey.** Read the project's agent instructions and `README.md` for a docs policy, and look for a docs site or generator (`mkdocs.yml`, Docusaurus, VitePress, Sphinx `conf.py`, a nav file). List every Markdown file under `docs/` (or the `[path]` argument) and the root doc files. Read each file's title and first section. With more than about 30 files, split the list across read-only `analyst` subagents (**Guard the Context Window** in `../../SKILL.md`); each returns one line per file: `path | target | topic | reason`. Find each path's references with `rg -n --hidden -g '!.git' -g '!node_modules' '<path>'`. For story folders (or loose story files) needing a `YYMMDD-` prefix or `Started`/`Updated` dates: derive `Started` from an existing date in the folder/file name, story docs, or existing index, else from git history (`git log --diff-filter=A --reverse --format=%ad --date=short -- <path>`), else file mtime; derive `Updated` from the latest date in the story docs or existing index, else from git history (`git log -1 --format=%ad --date=short -- <path>`), else file mtime. Flag any mtime fallback for confirmation.
2. **Plan.** Present one table, `Current | Proposed | Action | Why`, where Action is `keep`, `move`, `rename`, `merge into <path>`, `split`, `rewrite to template`, or `delete`. Propose `delete` only for an empty doc or a doc whose every fact already lives elsewhere, and name where. Propose `rewrite to template` only when the doc lacks what its target needs, never for style. For story folder renames to `YYMMDD-<title>/` and backfilled `Started`/`Updated` dates, cite the date source (doc, git history, or mtime fallback) in `Why` or the index notes. Below the table, give the reference count to rewrite and the index rows or schema changes to apply. When a docs site owns `docs/`, mark each move that changes a published URL or nav entry.
3. **Confirm.** In Direct Mode, wait for the user to approve or edit the plan. In Agent Mode, apply the plan except deletions and moves that change a published URL; list those under the report's needs-your-check section. When the user asked only for a diagnosis, stop here.
4. **Apply** in one change:
   - Move and rename with `git mv` so history follows.
   - Merge without dropping facts; the result follows the target's template. Rewrite with the templates in `../doc/SKILL.md`, and run `../doc/references/korean-writing.md` for Korean docs.
   - Rewrite every reference to an old path in the same change, including relative links inside moved docs, recomputed from each file's new location. Build an `old -> new` path map and apply it with one script over the reference hits (**Build the Lever** in `../../SKILL.md`).
   - Write `docs/INDEX.md` per the Docs Index rule in `../doc/SKILL.md` (including `Started` matching each story folder's `YYMMDD-` prefix and `Updated` from the latest progress date or git history when unknown, the legacy story index merge, and the agent-instructions proposal).
5. **Verify** (**Prove It Works** in `../../SKILL.md`): `rg` finds no old path outside git history and changelogs; every relative Markdown link in `docs/` and in the changed files resolves; every story folder has a `YYMMDD-` prefix matching its `Started` column in `docs/INDEX.md` and carries both `Started` and `Updated`; index rows and files on disk match in both directions; the project's lint or format check passes. Delete the one-off script.

**Reply:** the plan table with each row's final state, the references rewritten, the verification output, and every planned item not applied with its reason.
