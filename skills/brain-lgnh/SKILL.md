---
name: brain-lgnh
description: "Second brain knowledge capture and query workflow runner."
disable-model-invocation: false
---

# BRAIN-LGNH Skill Runner

Execute second brain knowledge capture and query workflows (in `<brain>`, see below) when invoked with `/brain-lgnh <keyword>` or matching brain workflow intent.

## Rules

- NEVER run `glob`, `grep`, or directory listings to explore or verify catalog files.
- Read the exact relative file path (`catalog/<filename>.md`) directly.
- Strictly adhere to second brain constraints: NEVER run `ingest` or `init` workflows.
- Note naming across all workflows MUST follow shared Obsidian rules in `catalog/naming.md`.
- NEVER write to `brain-hindsight` MCP (`retain`, `sync_retain`, `update_*`, `create_*`, `delete_*`, `clear_*`) in any workflow. Persist notes only as files under `<brain>/`. Only `recall`/`reflect` reads in `catalog/query.md` are allowed.

## Brain Root (`<brain>`)

Before any workflow, resolve `<brain>` once:

1. Read `~/loegnah/ai-kit/brain-lgnh/config.json` and use its `brainRoot` value, expanding a leading `~`.
2. If the file or `brainRoot` is missing, use the default `~/note/brain` and say so in one line of the reply.

Every `<brain>/...` path in the catalog files resolves against this root. The layout under it (`raw/`, `daily/`, `wiki/`, `refs/`, `index.md`) is fixed.

## Workflow Dispatcher

Match the user's keyword or intent against the workflows below:

| Keywords / Intent                                      | Target Workflow | Catalog File               |
| :----------------------------------------------------- | :-------------- | :------------------------- |
| `capture-all`, `capture`, `save`, `note`, `memo`       | Capture All     | `catalog/capture-all.md`   |
| `capture-daily`, `save to daily`, `daily memo`         | Capture Daily   | `catalog/capture-daily.md` |
| `capture-guide`, `guide`, `howto`, `recipe`, `runbook` | Capture Guide   | `catalog/capture-guide.md` |
| `query`, `search`, `find`                              | Query           | `catalog/query.md`         |
| `upsert`, `update`, `append`, `add`                    | Upsert          | `catalog/upsert.md`        |

## Execution Procedure

1. **Resolve Brain Root**: Resolve `<brain>` as described above.
2. **Match Workflow**: Identify the catalog file from the table above.
3. **Read Catalog Directly**: Read `catalog/<filename>.md` directly using relative path.
4. **Execute Steps**: Follow the instructions in the catalog file sequentially.

## Fallback / No-Keyword Behavior

If invoked without a keyword (`/brain-lgnh` only) or if no workflow matches:

- Print the table above to guide available commands and ask the user to choose.
- Do not read any catalog files or inspect directories.
