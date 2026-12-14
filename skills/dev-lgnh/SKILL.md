---
name: dev-lgnh
description: "Developer workflow runner (refactoring, skill sync, explanations, prompt generation)."
disable-model-invocation: true
---

# DEV-LGNH Skill Runner

Execute developer workflows (refactoring, skill sync, explanations, prompt generation) when invoked with `/dev-lgnh <keyword>` or matching workflow intent.

## Rules

- NEVER run `glob`, `grep`, or directory listings to explore or verify catalog files.
- Read the exact relative file path (`catalog/<filename>.md`) directly.

## Workflow Dispatcher

Match the user's keyword or intent against the workflows below:

| Keywords / Intent                                           | Target Workflow    | Catalog File                |
| :---------------------------------------------------------- | :----------------- | :-------------------------- |
| `refactor`, `ts-refactor`, `refactor-ts`, `style-refactor`  | Style Refactor     | `catalog/refactor/SKILL.md` |
| `skill-sync`, `update-skills`, `sync-skills`, `skill-audit` | Project Skill Sync | `catalog/skill-sync.md`     |
| `eli5`, `explain-5`, `explain`                              | ELI5 Explainer     | `catalog/eli5.md`           |
| `meta-prompt`, `prompt`, `prompt-gen`                       | Meta-Prompt        | `catalog/meta-prompt.md`    |

## Execution Procedure

1. **Match Workflow**: Identify the catalog file from the table above.
2. **Read Catalog Directly**: Read `catalog/<filename>.md` directly using relative path.
3. **Execute Steps**: Follow the instructions in the catalog file sequentially.

## Fallback / No-Keyword Behavior

If invoked without a keyword (`/dev-lgnh` only) or if no workflow matches:

- Print the table above to guide available commands and ask the user to choose.
- Do not read any catalog files or inspect directories.
