---
name: loegg-global-setup
description: "Choose the harnesses, models, and efforts loegg may use on this machine, and install the `scout` and `analyst` subagents for OMP, Claude Code, and Antigravity. Invoked via `/loegg global-setup`."
disable-model-invocation: true
---

# Global Setup

Set up this machine for loegg's two ways of delegating (`### Subagent or Session` in `../../SKILL.md`):

- **Sessions**: save which harnesses loegg may open, and the model and effort for each role, in `~/loegnah/ai-kit/loegg/config.json`.
- **Subagents**: install `scout` and `analyst` in each chosen harness.

> **Repository boundary rule**: Inside a repository whose `AGENTS.md` forbids touching paths outside the repo root, do not modify `~/.omp/`, `~/.claude/`, `~/.gemini/`, `~/.agents/`, or `~/loegnah/ai-kit/` without explicit user approval, unless that `AGENTS.md` exempts the path.

## Step 1. Choose the Harnesses

Do this before any other step. Check which CLIs are installed (`claude`, `omp`, `agy`) and read the existing config. Then ask one multi-select question with the structured-question tool: which harnesses does the user use on this machine? List all three, and mark the ones that are installed and the ones already in the config. Wait for the answer; never infer it from what is installed.

The answer limits Steps 2 to 4: show models, save roles, and install subagents only for the chosen harnesses. Never create a home folder (`~/.claude/`, `~/.gemini/`, `~/.omp/`) for a harness the user did not choose. loegg never opens a session on a harness the user did not choose, even when its CLI is installed.

## Step 2. Set the Session Roles

Show the defaults for the chosen harnesses, ask whether to change any, and check only the values the user changes against what the harness offers (`agy models`, `omp models`, or the orchestration tool's model list). Keep the defaults as written: `agy models` lists only IDs with an effort suffix, and Orca's list has only base IDs, so neither one shows every valid value.

| Role                | `claude`            | `antigravity`              | `omp`         |
| :------------------ | :------------------ | :------------------------- | :------------ |
| `architect`         | `opus` / `high`     | `gemini-4-neon-xhigh`      | `@architect`  |
| `debugger`          | `opus` / `high`     | `gemini-4-neon` / `high`   | `@debugger`   |
| `reviewer`          | `opus` / `medium`   | `gemini-4-neon` / `high`   | `@reviewer`   |
| `security-reviewer` | `opus` / `high`     | `gemini-4-neon-xhigh`      | `@auditor`    |
| `builder`           | `sonnet` / `medium` | `gemini-helium` / `high`   | `@builder`    |
| `refactorer`        | `sonnet` / `medium` | `gemini-helium` / `high`   | `@refactorer` |
| `supervisor`        | `sonnet` / `medium` | `gemini-helium` / `high`   | `@reviewer`   |
| `implementer`       | `sonnet` / `low`    | `gemini-helium` / `medium` | `@worker`     |

- An entry without an effort leaves `effort` out of the config. `gemini-4-neon-xhigh` carries its effort in the model ID.
- OMP values are roles from `modelRoles` in `~/.omp/agent/config.yml`, which holds each role's models and thinking levels. Check that every role used here exists there.

## Step 3. Save the Config

Always save `~/loegnah/ai-kit/loegg/config.json`, even when the user keeps every default. Create the directory if it is missing. Write all eight roles for each chosen harness; this example is cut short:

```json
{
  "harnesses": {
    "claude": {
      "roles": {
        "architect": { "model": "opus", "effort": "high" },
        "reviewer": { "model": "opus", "effort": "medium" }
      }
    },
    "omp": {
      "roles": {
        "architect": { "model": "@architect" }
      }
    }
  }
}
```

- **Keys**: `claude`, `antigravity`, `omp`. When the file already exists, keep the entries of harnesses the user did not change in this run, and remove a harness only when the user drops it.
- **Old formats**: delete a `slots` key and write `roles` from Step 2; the two hold different data, so do not convert one into the other. If `~/.agents/loegg/{omp,claude,antigravity,models}.md` or `~/.claude/rules/loegg` exists, delete it after confirming with the user; nothing reads it any more.

## Step 4. Install the Subagents

Install only `scout` and `analyst`, only in the chosen harnesses, after the user approves. Both are read-only. Copies that are already in another harness are harmless: only `config.json` decides where loegg opens sessions.

| Harness     | Template                  | Target                     | `analyst`           | `scout`                                                                          |
| :---------- | :------------------------ | :------------------------- | :------------------ | :------------------------------------------------------------------------------- |
| Claude Code | `agents/claude/*.md`      | `~/.claude/agents/`        | `sonnet` / `medium` | `sonnet` / `low`                                                                 |
| Antigravity | `agents/antigravity/*.md` | `~/.gemini/config/agents/` | `flash`             | `flash`                                                                          |
| OMP         | `agents/omp/*.md`         | `~/.omp/agent/agents/`     | `@analyst` first    | Bundled: `@finder` under `task.agentModelOverrides` in `~/.omp/agent/config.yml` |

Frontmatter rules when the user customizes a template:

- **Claude Code**: `model` takes `opus`, `sonnet`, `haiku`, or `inherit`. Always set `effort`. Block edits with `disallowedTools: Write, Edit, NotebookEdit` and omit `tools`, so `Bash` and MCP servers stay available.
- **Antigravity**: `model` takes a tier alias, and `effort` is ignored. Keep `flash`. Declare `tools` explicitly (`read_file`, `run_command`, `send_message`, `search_web`); `disallowedTools` is not supported, and an unknown tool name breaks the agent. Do not list MCP or task-management tools, which are attached automatically. Keep `subagent: true`, `mainAgent: false`, and `commandExecutionPolicy: sandbox`.
- **OMP**: `model` takes only `@<role>` entries, never a concrete model ID.

## Step 5. Remove the Retired Subagents

Earlier versions installed eight more subagents that are now session roles: `architect`, `builder`, `debugger`, `refactorer`, `implementer`, `reviewer`, `security-reviewer`, `supervisor`. Look for `<name>.md` in each target folder above that exists, and for their `task.agentModelOverrides` entries in `~/.omp/agent/config.yml`. List what you find, flag any file the user appears to have customized, and delete only after the user confirms.

## Report

State the chosen harnesses, the saved roles, the installed and removed subagents, and that new subagents appear in the next session of each harness.
