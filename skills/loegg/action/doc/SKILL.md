# Doc

Distill reusable knowledge from the current session and save it as a concise Markdown document under the appropriate `docs/` location (`docs/design/`, `docs/rule/`, `docs/guide/`, `docs/note/`, `docs/story/`, or `docs/GLOSSARY.md`), and keep `docs/INDEX.md` current. Run standalone with `/loegg doc [category]`, or when asked to document takeaways during a workflow.

## Language

Write the document in the user's language (default Korean if the conversation is in Korean). Skill instructions are in English. For Korean documents, follow [`references/korean-writing.md`](references/korean-writing.md) while writing and run its self-check before saving.

## Arguments

- `category / topic` (optional):
  - If invoked with a category argument (`/loegg doc <design|rule|guide|note|story|glossary>`), route directly to that category unless the content clearly belongs elsewhere.
  - If invoked generally (`doc`, `docs`) or without a category, classify the session takeaway into one of the six targets below (or split into separate targets if multiple distinct categories apply).

## Directory Taxonomy & Routing Rules

### 1. Respect Project Guidelines, `README.md`, and Existing `docs/` Structure First

- **Project Instructions & Docs Policy**: Check already-loaded agent instructions (`AGENTS.md`, `CLAUDE.md`, etc.) and root `README.md` (or `docs/README.md`) to see if the project specifies where documentation, rules, or architecture notes belong, or requires updating an index/table of contents.
- **Existing Directory / File Conventions**: Inspect the project's existing `docs/` tree (or guideline-specified path). If the project already uses an established directory or file (e.g., `docs/architecture/` instead of `docs/design/`, `docs/rules/` instead of `docs/rule/`, `docs/guides/` instead of `docs/guide/`, `docs/notes/` or `docs/tips/` instead of `docs/note/`, `docs/stories/`, `docs/log/` or `docs/journal/` instead of `docs/story/`, or root `GLOSSARY.md` / `docs/glossary.md`), use that existing path and follow its naming/formatting conventions.

### 2. Default Target Structure

When no equivalent path exists, route by content nature into these targets under `docs/`:

| Target Path        | Type        | Criterion ("One-Line Rule")                | What Belongs Here                                                                                                                                                                                                                                                                                   |
| :----------------- | :---------- | :----------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/design/`     | Directory   | **"How it is structured & why"**           | System/module architecture, data & state flow, schemas, component boundaries, design rationale / ADRs.                                                                                                                                                                                              |
| `docs/rule/`       | Directory   | **"What MUST or NEVER be done"**           | Coding conventions, strict invariants, Do / Don't constraints, naming/pattern enforcement rules.                                                                                                                                                                                                    |
| `docs/guide/`      | Directory   | **"How to set up, run, or do it"**         | Step-by-step how-to guides, local/dev setup, deployment/migration procedures, operational workflows.                                                                                                                                                                                                |
| `docs/note/`       | Directory   | **"What we learned & watch outs"**         | Timeless tips, troubleshooting conclusions, gotchas/caveats/pitfalls, investigation findings. Conclusion only; kept current.                                                                                                                                                                        |
| `docs/story/`      | Directory   | **"What we planned, tried & how it went"** | One folder per effort (`YYMMDD-<title>/`, where `YYMMDD` is the start date): `INTENT.md` for the problem and options weighed while the work is still under discussion, `PLAN.md` for the plan and its progress, and `REVIEW.md` for the result, insights, and watch-outs once the work is finished. |
| `docs/GLOSSARY.md` | Single File | **"What domain terms & symbols mean"**     | Ubiquitous language, domain terms, abbreviations, business-term <-> code-symbol mappings, disambiguations.                                                                                                                                                                                          |

### 3. Update vs. Create

- **Directory Targets (`design`, `rule`, `guide`, `note`)**: If an existing file in the target folder already covers the same topic, update/append to that file rather than creating a duplicate; otherwise create `<target-dir>/<kebab-case-slug>.md` (or match the directory's existing filename style).
- **Story Target (`docs/story/`)**: One folder per effort, not per day. Before creating one, read the `## Story` section of `docs/INDEX.md` (list `docs/story/` when it is absent) and reuse the folder whose goal matches the current work, regardless of its start-date prefix—never rename the folder or split it by day when resuming later; work toward a different goal gets a new folder that links the earlier story. Always name a new folder `YYMMDD-<title>/` (short kebab-case, Korean allowed), where `YYMMDD` is the effort's start date taken from the environment (`date +%y%m%d`), never guessed. A folder holds one file per stage: `INTENT.md` (options under review), `PLAN.md` (plan and progress), and `REVIEW.md` (closing review with insights). Write one only when the user asks or a playbook calls for it (`../../playbooks/multi-phase-plan.md`, `../../playbooks/pause-safely.md`). When the user asks to save the work to a story, pick the file by the work's state:
  - **Nothing in the deliverable (code, docs, config) has changed yet**: write or update `INTENT.md` (template in E). Prototype runs during discussion are evidence under `Options weighed`, not progress. Once `PLAN.md` exists, `INTENT.md` is frozen (see `../../playbooks/multi-phase-plan.md` step 5).
  - **Work is under way**: update `PLAN.md` per `../../playbooks/multi-phase-plan.md` (checkboxes, phase `Notes`, `Paused` section). With no `PLAN.md`, say the work is unfinished and ask whether to write a `PLAN.md` now or wait to write `REVIEW.md`.
  - **Work is finished**: write `REVIEW.md` (template in E). It is the story's closing write-up, unrelated to the `review` action's report.

  A folder that already has a legacy `STORY.md` keeps using it in place of `REVIEW.md`.

- **Docs Index (`docs/INDEX.md`)**: One index for every doc under `docs/` (or `INDEX.md` at the root of the docs path the project uses), so a reader opens it instead of searching. Whenever you create, move, or delete a doc, change its topic, or create/update any story file (`INTENT.md`, `PLAN.md`, `REVIEW.md`, or legacy `STORY.md`), upsert its row in the same edit (create the file if absent): for a story, keep `Started` fixed to the folder's `YYMMDD` start date and set `Updated` to today's date (`date +%Y-%m-%d`, never guessed). On every run, also compare the rows with the files on disk: add missing rows and drop rows whose file is gone. Give each doc file one row and each story folder one row; story sibling files and supporting files (Archify's `diagrams/`) get none. Template in G.
  - If the project already keeps its own docs index (a `docs/README.md` table of contents, a docs-site nav), maintain that one and do not add `docs/INDEX.md`.
  - Merge a legacy `docs/story/INDEX.md` into the `## Story` section and delete it in the same edit.
  - When you first create `docs/INDEX.md` and the project's agent instructions (`AGENTS.md`, `CLAUDE.md`) do not mention it, propose adding this line to them and write it only after the user agrees: `Before searching docs/, read docs/INDEX.md and open only the docs its rows point to.`
- **Single-File Target (`docs/GLOSSARY.md`)**: Always upsert into the single glossary file—create `docs/GLOSSARY.md` if absent, or add/update entries in place (sorted logically by domain group or alphabetically) without duplicating existing terms.
- **`note` vs `story`**: A `note` states a conclusion that stays true and is edited in place; a `story` records one effort from review to finish. An insight or watch-out in `REVIEW.md` that holds beyond this effort must also be written or updated in `design`, `rule`, `guide`, `note`, or `GLOSSARY.md` and linked from its `REVIEW.md` line, so the next effort finds it without opening old stories.

## Category-Specific Document Templates

Keep all documents terse, concrete, and free of session trial-and-error chatter. Include exact file paths, commands, or code snippets.

### A. `docs/design/` Template

- `# <Title>`
- **Overview / Context**: Purpose and scope of the module or system (1–3 lines).
- **Structure & Flow**: Component responsibilities, data/control flow (use a Mermaid diagram when helpful).
- **Key Decisions & Tradeoffs**: Why this design was chosen over alternatives.
- **Related Files**: Key entrypoints and file paths.

### B. `docs/rule/` Template

- `# <Title>`
- **Scope**: Where and when this rule applies.
- **Rules (`MUST` / `NEVER`)**: Direct imperative statements of required and forbidden patterns.
- **Examples**: Minimal `Good` vs. `Bad` code or command examples.
- **Rationale**: Brief reason why violating this rule causes bugs or maintenance debt (1–2 lines).

### C. `docs/guide/` Template

- `# <Title>`
- **Goal / When to Use**: What this guide accomplishes and when to follow it (1–2 lines).
- **Prerequisites** (if applicable): Required tools, env vars, permissions, or prior state.
- **Steps**: Ordered, copy-pasteable commands and actions.
- **Verification**: How to confirm the procedure succeeded.

#### Reusable verification procedures

When a verification procedure is needed repeatedly, or an existing recipe no longer matches the app, update the target project's existing verification guide first. If none exists, use `<target-project>/docs/guide/verification.md`, adapting to that project's established docs layout (for example `docs/guides/`). Keep project-specific commands out of loegg; do not create a guide for every task.

Record the launch command and readiness condition, required environment variable names (never secret values), user-facing actions, expected evidence, and cleanup for processes or scratch state the check creates. Reuse existing scripts rather than copying their implementation. Base runnable instructions on an observed run; label any unexecuted branch as unverified. A saved recipe is not a passing result: execute the relevant steps for the current change and update stale instructions from what actually happened.

### D. `docs/note/` Template

- `# <Title>`
- **Context / Situation**: When this note, tip, or gotcha applies (1–3 lines).
- **Key Tip / Root Cause & Solution**: Actionable takeaway, fix, or workaround.
- **Gotchas / Caveats** (if applicable): Pitfalls, edge cases, or side effects to watch out for.
- **References** (optional): Relevant repo paths or commands.

### E. `docs/story/` Templates

`PLAN.md` uses the template in `../../playbooks/multi-phase-plan.md`.

`docs/story/YYMMDD-<title>/INTENT.md` (edited in place during discussion; holds only why and what was weighed, never the plan's goal or phases):

```markdown
# <Title>

- **Problem**: What prompted this work and why it matters now (1–3 lines).
- **Direction**: Current leaning in 1–2 lines. Replace with `See [PLAN.md](./PLAN.md).` when `PLAN.md` is written.

## Options weighed

- **<Option>** — Chosen | Rejected | Open: why (1–2 lines).

## Open questions

- <Question> — what would settle it.
```

`docs/story/YYMMDD-<title>/REVIEW.md` (written once the work is finished; draws insights and watch-outs, never repeats the phase-by-phase record in `PLAN.md`):

```markdown
# <Title>

- **Finished**: YYYY-MM-DD
- **Status**: Done | Partial | Failed | Superseded
- **Result**: What came out and how it was verified (1–2 lines).

## What went differently than expected

- <Blocker, wrong assumption, or surprise> — what it cost.

## Insights

- <What this work taught> — link the `note` / `design` it was moved to when it holds beyond this work.

## Watch out next time

- <Pitfall to avoid> — link the `rule` / `note` it was moved to when it holds beyond this work.

## Follow-up

- <Remaining work>, or `None.`

## Related Docs

- [`./PLAN.md`](./PLAN.md) — phase-by-phase record (list every `design`, `rule`, `guide`, `note`, `GLOSSARY.md`, prior story, or sibling file created, updated, or referenced)
```

When finished work is reopened, append a `## YYYY-MM-DD — <focus>` section at the end and update `Finished` and `Status`; never rewrite earlier sections.

### F. `docs/GLOSSARY.md` Template (Single-File Upsert)

- `# Glossary`
- Maintain a clean Markdown table or structured term list (follow existing format if the file already exists):
  - **Term (용어)**: Domain/business term or abbreviation.
  - **Code / Symbol (코드 명칭)**: Corresponding entity, table, module, or identifier in code.
  - **Definition (정의)**: Clear, concise meaning in this project.
  - **Notes / Disambiguation (비고)**: Easily confused terms or key constraints (optional).

### G. `docs/INDEX.md` Template (Single-File Upsert)

```markdown
# Docs Index

Read this file first when looking for project docs. A doc not listed here does not exist.

## Design

| Doc                            | Covers       | Read when                                |
| :----------------------------- | :----------- | :--------------------------------------- |
| [`<slug>`](./design/<slug>.md) | 1-line scope | The task, symptom, or question it serves |

## Rule

## Guide

## Note

## Story

| Story                                       | Goal        | Status                                           | Started    | Updated    |
| :------------------------------------------ | :---------- | :----------------------------------------------- | :--------- | :--------- |
| [`YYMMDD-<title>`](./story/YYMMDD-<title>/) | 1-line goal | Exploring \| In Progress \| Done \| Partial \| … | YYYY-MM-DD | YYYY-MM-DD |

## Glossary

- [`GLOSSARY.md`](./GLOSSARY.md) — domain terms and their code names.
```

- `Rule`, `Guide`, and `Note` use the `Design` columns. Name each section after the folder it lists (`Architecture` when the project uses `docs/architecture/`), keep only sections that have rows, and write the cells in the docs' language.
- Write `Read when` as the situation a reader is in, not a restatement of the title. It is the only text a reader uses to decide whether to open the doc.
- Sort `Design` to `Note` rows by name and `Story` rows by `Updated`, newest first. `Started` is the story's start date (`YYYY-MM-DD`, matching the folder's `YYMMDD-` prefix and never changed when continuing later); `Updated` is the date of the latest progress (`YYYY-MM-DD`, updated whenever the story changes). `Exploring` marks a story folder with only `INTENT.md`, `In Progress` one with `PLAN.md` and no `REVIEW.md`, and the rest copy `REVIEW.md`'s `Status`.

## Execution Steps

1. **Extract & Classify**: Identify the reusable takeaway(s) from the current session (or user argument) and classify into `design`, `rule`, `guide`, `note`, `story`, or `glossary`. If nothing is clear to document, ask the user what to capture.
2. **Resolve Path**: Check project instructions (`AGENTS.md` / `CLAUDE.md`), `README.md`, and existing `docs/` paths first; otherwise fall back to `docs/design/`, `docs/rule/`, `docs/guide/`, `docs/note/`, `docs/story/`, or `docs/GLOSSARY.md` (creating the directory if it does not exist).
3. **Write / Update Markdown**: Apply the matching category template and write concise, high-signal Markdown. For Korean documents, run the `references/korean-writing.md` self-check before saving.
4. **Update the Index**: Apply the Docs Index rule above: upsert the rows this run changed, then reconcile the index with the files on disk.
5. **Report**: Output the saved file path(s), chosen category, a 1–2 line summary, and the index rows changed. When step 2 found the layout off the taxonomy (see Symptoms in `../doc-doctor/SKILL.md`), add one line suggesting `/loegg doc-doctor`; do not run it.
