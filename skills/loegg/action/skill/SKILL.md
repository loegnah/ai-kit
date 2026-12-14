# Skill

Create, capture from the current session, or update a project workflow skill (`SKILL.md`). Always check existing project skills first so repeated workflows update an existing skill instead of duplicating it. Run standalone with `/loegg skill [name or topic]`.

## Scope Boundary

- Use `../doc/SKILL.md` (`docs/guide/`) for human or agent reference docs (setup, run commands, verification guides).
- Use `../reflect/SKILL.md` (`reflect`) to mine a session transcript for durable lessons and decide which existing skills need edits.
- Use `skill` to create, capture, or update an agreed repeatable workflow that an agent executes step-by-step.
- Stay inside the target repository. Never write to global or home skill folders (`~/.claude/skills/`, `~/.agents/skills/`, `~/.cursor/skills/`) unless the user explicitly asks and confirms.

## Arguments

- `[name or topic]` (optional): target skill name, path, or workflow description. When omitted or when the user asks to turn the current work into a skill, extract the workflow from the current session.

## Step 1. Discover Existing Skills and Project Conventions

1. Check loaded project instructions (`AGENTS.md`, `CLAUDE.md`) for skill placement, registration tables, naming rules, or validation scripts. Follow the project's own convention when one exists.
2. Scan existing skill directories in the target repository (`.agents/skills/`, `.claude/skills/`, `.cursor/skills/`, `.codex/skills/`, `skills/`).
3. Match the requested workflow against existing skills:
   - **Matching skill exists -> Update mode (default).** Read it in full. Preserve working sections the user has not contradicted; revise changed steps, add missing branches, and prune stale lines in place.
   - **No match -> Create mode.** Use the project's established skill folder; if none exists, propose `.agents/skills/<kebab-name>/SKILL.md` (or the harness folder already used in the repo).

**Done when:** target path, mode (`Update` or `Create`), and any required project registration or validation command are settled from the repo itself.

## Step 2. Gather the Workflow

Pick the input source that fits the request:

- **Session capture (current session -> skill):** Extract the workflow from what actually worked in this conversation: trigger and inputs, ordered steps, concrete commands or tools, branch decisions, gotchas, and completion checks. Strip one-off context (ticket IDs, temporary filenames, dead-end detours) and keep only what repeats.
- **New or explicit update:** When decisions are still open, run 1–2 short frontier rounds (`../grill/SKILL.md` style, never a long questionnaire) covering only unsettled forks:
  1. **Invocation:** user-invoked (`disable-model-invocation: true`, zero always-on context load — default for agreed manual workflows) vs. model-invoked (autonomous trigger via `description`).
  2. **Procedure:** inputs, ordered steps, key branches, and what "done" looks like.
  3. **Exclusions:** adjacent tasks that must not trigger or use this skill.

**Done when:** every step has a concrete action and checkable completion state, with no open scope or invocation fork.

## Step 3. Confirm Before Writing

Show a compact plan and wait for user approval before editing or creating files:

- Mode (`Update <path>` or `Create <path>`) and any registration file to update.
- Invocation choice (`disable-model-invocation: true` vs. model-invoked) and exact `description`.
- Numbered step outline and any supporting files (`references/<file>.md`, `scripts/<file>`) if needed.

## Step 4. Write or Update to Spec

Follow the Agent Skills (`agentskills.io`) format and agent-writing rules:

### Layout and Frontmatter

- Keep `<skill-dir>/SKILL.md` as the entry point. Add `references/<file>.md` only for bulky templates or branch-specific material read at a named step, and `scripts/<file>` only for fragile deterministic work. Keep supporting files one level deep. Do not add `README.md` or `CHANGELOG.md` inside a skill.
- YAML frontmatter (unless the project's router convention omits it for internal sub-files):
  - `name`: 1–64 chars, lowercase letters, digits, single hyphens, matching the skill folder name.
  - `description`: one YAML scalar (quote or `>-` when needed), third person, at most 1,024 chars.
    - **User-invoked (`disable-model-invocation: true`):** one-line human summary; strip trigger lists.
    - **Model-invoked:** front-load what it does, keep one distinct trigger per branch (collapse synonyms), and state when not to use it.

### Procedure and Prose Quality

- **Imperative steps with explicit branches:** write ordered commands ("Read", "Run", "Check") and spell out every branch.
- **Checkable completion criteria:** end steps (or the workflow) with an observable, exhaustive done condition so the agent cannot stop early.
- **Information hierarchy:** keep only steps every run needs in `SKILL.md` (aim under ~150 lines; hard ceiling 500 lines and 20,000 bytes, checked with `wc -c`, because after compaction Claude Code re-attaches an invoked skill cut at 20,000 characters). Move branch-only details behind an explicit pointer ("Read `references/<file>.md` before step 3").
- **Templates over prose:** show required output shapes with fenced examples instead of describing them in paragraphs.
- **Positive steering:** state the target behavior directly ("Write one-line summaries"). Keep prohibitions only for hard guardrails, paired with the positive target.
- **Single source of truth & pruning:** state each rule once; remove no-op sentences the model already obeys by default; do not duplicate facts easily read from the environment (`package.json`, directory layout, `--help`), and instead record unwritten conventions, rationale, and gotchas.
- **Paths & boundaries:** write file-relative paths with forward slashes; never instruct writes outside the target repo or external messages without explicit confirmation.
- **Update discipline:** in Update mode, make the minimal in-place edit and delete stale sediment instead of layering caveats on top.

## Step 5. Lightweight Verification

Agreed project workflows do not need automated benchmark suites or variance loops by default:

1. Check YAML frontmatter syntax, `name` vs. directory match, and verify that every relative path inside the skill resolves on disk.
2. Run the project's own skill validator, lint, or check command if one exists.
3. Review the diff or new file with `../review/SKILL.md` per `## Final Workflow Step: Review` in `../../SKILL.md`.
4. Only when the user asks to test triggering or compliance—or a rule keeps failing in practice—run one targeted fresh-subagent dry run on a realistic prompt and fix only what broke.

## Reply

Follow `## Writing the reply` in `../../SKILL.md`: state the mode (`Created` or `Updated`), file path(s), invocation choice, any registration files touched, and the checks actually run.
