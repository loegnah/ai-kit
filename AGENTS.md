## Scope & Boundaries (!IMPORTANT / CRITICAL)

- **ABSOLUTE RULE: NEVER** touch, modify, create, or delete ANY files outside this repository directory (such as `~/.agents/`, user home directory, or any global paths) under ANY circumstances. All operations MUST strictly stay within the project root.
  - **Exception**: `~/loegnah/ai-kit/` holds ai-kit's per-machine data (for example `~/loegnah/ai-kit/brain-lgnh/config.json`). You may read, create, and modify files inside it.
- **SKILLS DEFINITION**: In this repository, `skill` or `skills` **EXCLUSIVELY** refers to the local `./skills/` directory inside this repository—**NEVER** external, home, or global skill directories.
- **LOEGG SELF-CONTAINMENT**: `skills/loegg/` MUST work as a complete skill on its own. NEVER make any file under it read, run, link to, or require another skill: the `*-lgnh` runners, their `catalog/`, the external originals in `.upstream/`, or any external or global skill. loegg may adopt features from other skills, but every adopted feature MUST live inside `skills/loegg/`.
  - **Exception**: orchestration depends on the tool the user runs, so loegg may tell the agent to follow the session's own skill for running worker agents (for example Orca's `orchestration`) when one is present, and to ask the user when none is. Keep loegg's notes per tool in `skills/loegg/references/orchestration/<tool>.md`.
  - Port adopted instructions into loegg's own files. Copy any scripts, data, and license an adopted feature needs into a `vendor/` directory next to the action that uses it (e.g. `action/archify/vendor/`, `action/statechart/vendor/`), and record the upstream source and version in that action's `SKILL.md`.
  - External originals (`pstack`, `mattpocock`, `superpowers`, `hallmark`, `archify`, `im-not-ai`, `shadcn-improve`, `compound-engineering`, `bug-hunter`) are git clones in the gitignored `.upstream/` at the repo root, never under `skills/`. `bun run .agents/skills/update-loegg/scripts/upstream.ts fetch` downloads them. The original version loegg last reflected (per source and per `vendor/` copy) is recorded in `.agents/skills/update-loegg/upstream.json`.
  - Updating `.upstream/` does not update loegg's copies. Refresh a loegg `vendor/` copy as its own explicit step.
  - Before finishing a loegg change, this must print nothing: `grep -rnE --exclude-dir=vendor -e '-lgnh|catalog/' skills/loegg`.

## Lint & Format

- When complete a task, run lint and format (`bun run check`).
  If there are any errors, fix them.

## Docs

- Before searching docs/, read docs/INDEX.md and open only the docs its rows point to.

## When adding or removing skills

Skills are organized into entrypoint runners and orchestrators under `skills/`:

- `skills/loegg/`: Agent style and workflow orchestrator (`/loegg <action|task>`)
- `skills/dev-lgnh/`: Developer workflows (`/dev-lgnh <subcommand>`)
- `skills/git-lgnh/`: Git automation and repository maintenance (`/git-lgnh <subcommand>`)
- `skills/brain-lgnh/`: Second brain capture and query workflows (`/brain-lgnh <subcommand>`)
- `skills/lang-lgnh/`: Translation, Korean text humanizing, and language learning workflows (`/lang-lgnh <subcommand>`)

To add/modify skills:

1. For `*-lgnh` runners: add/modify instruction files under `skills/<runner>/catalog/<skill-name>.md` (or `catalog/<name>/INDEX.md` for multi-skill catalogs) and register the mapping in `skills/<runner>/SKILL.md`.
2. For `loegg`: add/modify files under `skills/loegg/action/`, `mode/`, `util/`, or `playbooks/` and register the dispatch rule in `skills/loegg/SKILL.md`.
