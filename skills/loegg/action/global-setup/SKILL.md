---
name: loegg-global-setup
description: "Configure general-purpose subagents and role mappings for OMP (`@<role>` routing), Claude Code (`opus`/`sonnet`/`haiku` subagents), and Antigravity (`~/.gemini/config/agents/*.md` subagents) used across ordinary sessions and loegg workflows. Invoked via `/loegg global-setup`."
disable-model-invocation: true
---

# Global Setup

Configure general-purpose specialist subagents for **OMP**, **Claude Code**, and **Antigravity** so both everyday work and **loegg** multi-agent workflows (`arena`, `analyze`, `review`, `ui-audit`, `interrogate`, `architect`, `how`, `why`, `recall`, `reflect`, `feature`) dispatch subagents by **agent name**, never by passing raw `provider/model:effort` strings at call time.

> **Repository boundary rule**: Inside a repository whose `AGENTS.md` forbids touching paths outside the repo root, do not modify `~/.omp/`, `~/.claude/`, `~/.gemini/`, `~/.agents/`, or `~/loegnah/ai-kit/` without explicit user approval, unless that `AGENTS.md` exempts the path.

## Core Design

- **No `~/.agents/loegg/models.md` or per-call `model` strings**: None of OMP (with `task.perCallModel: off` by default), Claude Code (`Agent` tool accepts aliases only and runs on a single provider), or Antigravity (`invoke_subagent` selects named subagents and tier aliases `inherit`/`flash`/`flash_lite`/`pro`) supports passing arbitrary `provider/model:effort` identifiers at spawn time. If legacy `~/.agents/loegg/models.md` or `~/.claude/rules/loegg` exists, remove it after confirming with the user.
- **Shared general-purpose specialist roster**: All three harnesses expose the same 10 general-purpose agent names (`architect`, `builder`, `debugger`, `analyst`, `refactorer`, `implementer`, `reviewer`, `security-reviewer`, `supervisor`, `scout`) without `loegg-` prefixes so they work identically in ordinary coding sessions and inside `/loegg`.
- **Harness-native model binding**:
  - **OMP**: Canonical role-based templates live in `agents/omp/*.md` and install into `~/.omp/agent/agents/*.md` (plus bundled overrides under `task.agentModelOverrides` in `~/.omp/agent/config.yml`). Every agent binds exclusively to **`@<role>`** aliases in `config.yml` (`modelRoles`), never concrete model names; multi-model roles in `config.yml` handle pool/random selection at the OMP layer.
  - **Claude Code**: Canonical subagent templates live in `agents/claude/*.md` and install or customize into `~/.claude/agents/*.md` using official frontmatter (`model: opus | sonnet | haiku`, `effort: low | medium | high | xhigh | max`).
  - **Antigravity**: Canonical subagent templates live in `agents/antigravity/*.md` and install or customize into `~/.gemini/config/agents/*.md` using Antigravity custom-agent frontmatter (`subagent: true`, `mainAgent: false`, `model: inherit | flash | flash_lite | pro`, explicit `tools`, `commandExecutionPolicy: sandbox`). Because all three template folders live inside `action/global-setup/agents/`, `npx skills add` ships them together with **loegg**.

---

## Step 1. Detect Target Harness

Identify which harness to configure from the current session's subagent tool:

- `task` with `tasks[]` -> **OMP**
- `Agent` with `subagent_type` -> **Claude Code**
- `invoke_subagent` (`TypeName`) / `define_subagent` -> **Antigravity**

Or ask via the structured-question tool whether to set up **OMP**, **Claude Code**, **Antigravity**, or **All**.

---

## Step 2A. OMP Setup (Role-Based Routing Only)

Never write concrete `provider/model` identifiers into OMP agent files or **loegg** configs. Every OMP subagent resolves through `@<role>` entries in `~/.omp/agent/config.yml`.

### 1. Inspect existing OMP roles and agents

Read `~/.omp/agent/config.yml` (`modelRoles` and `task.agentModelOverrides`), `~/.omp/agent/agents/*.md`, and the canonical templates in `agents/omp/*.md`. Check them against the standard role-backed specialist roster:

| Agent               | Template / Source                   | Target in OMP                        | Bound `@<role>` Priority                            | Purpose                                                    |
| :------------------ | :---------------------------------- | :----------------------------------- | :-------------------------------------------------- | :--------------------------------------------------------- |
| `architect`         | `agents/omp/architect.md`           | `~/.omp/agent/agents/architect.md`   | `@architect`, `@debugger`, `@builder`, `@default`   | System architecture, module boundaries, design trade-offs  |
| `builder`           | `agents/omp/builder.md`             | `~/.omp/agent/agents/builder.md`     | `@builder`, `@refactorer`, `@worker`, `@default`    | Complex end-to-end feature, API, and UI implementation     |
| `debugger`          | `agents/omp/debugger.md`            | `~/.omp/agent/agents/debugger.md`    | `@debugger`, `@architect`, `@builder`, `@default`   | Root-cause bug hunting, repros, runtime/infra failures     |
| `analyst`           | `agents/omp/analyst.md`             | `~/.omp/agent/agents/analyst.md`     | `@analyst`, `@reviewer`, `@architect`, `@default`   | Long-context doc, log, transcript, and code-flow synthesis |
| `refactorer`        | `agents/omp/refactorer.md`          | `~/.omp/agent/agents/refactorer.md`  | `@refactorer`, `@architect`, `@builder`, `@default` | Multi-file structural refactoring and API migration        |
| `implementer`       | `agents/omp/implementer.md`         | `~/.omp/agent/agents/implementer.md` | `@worker`, `@smol`, `@default`                      | Fast parallel worker for non-overlapping slices            |
| `supervisor`        | `agents/omp/supervisor.md`          | `~/.omp/agent/agents/supervisor.md`  | `@architect`, `@debugger`, `@reviewer`              | Requirement compliance and completion verification         |
| `scout`             | OMP Bundled (`agentModelOverrides`) | `~/.omp/agent/config.yml`            | `@finder`                                           | Fast read-only codebase search and pattern discovery       |
| `reviewer`          | OMP Bundled (`agentModelOverrides`) | `~/.omp/agent/config.yml`            | `@reviewer`                                         | Code review for regressions and defects                    |
| `security-reviewer` | OMP Bundled (`agentModelOverrides`) | `~/.omp/agent/config.yml`            | `@auditor`                                          | Read-only security and strict logic auditing               |

_(Bundled `task` -> `@builder` and `sonic` -> `@lite` remain available for general OMP delegation.)_

### 2. Verify and confirm with the user

1. Check that every referenced `@<role>` (`architect`, `builder`, `debugger`, `analyst`, `refactorer`, `worker`, `finder`, `reviewer`, `auditor`, `lite`, `smol`, `default`) exists under `modelRoles` in `~/.omp/agent/config.yml`.
2. Flag any `~/.omp/agent/agents/*.md` file that hardcodes a `provider/model` string instead of `@<role>`, or any missing specialist agent file.
3. Present the detected `agent -> @role` mapping (alongside the current `modelRoles` pools from `config.yml`) via the structured-question tool and ask whether to:
   - Keep the current role-backed setup as-is (when all agents and `@<role>` mappings are already in place),
   - Install or update `~/.omp/agent/agents/<name>.md` from `agents/omp/<name>.md` (and/or add missing `task.agentModelOverrides` entries in `~/.omp/agent/config.yml`), or
   - Remap which `@<role>` backs specific agents.
4. When installing or updating `~/.omp/agent/agents/<name>.md`, copy the body from `agents/omp/<name>.md` and keep `model:` strictly as `@<role>` entries—never concrete model IDs.

---

## Step 2B. Claude Code Setup (`~/.claude/agents/*.md`)

Claude Code subagents are general-purpose Markdown files following the Claude Code subagent specification. Canonical templates live in `agents/claude/*.md` and install into `~/.claude/agents/*.md`.

### 1. Subagent frontmatter rules (Claude Code spec)

- **`name`**: General-purpose lowercase identifier (`architect`, `builder`, `debugger`, `analyst`, `refactorer`, `implementer`, `reviewer`, `security-reviewer`, `supervisor`, `scout`). Never prefix with `loegg-` or include `:`.
- **`model`**: Choose among `opus`, `sonnet`, `haiku` (or `inherit`).
- **`effort`**: Explicitly set `low`, `medium`, `high`, `xhigh`, or `max` in frontmatter. Without `effort`, switching to a different model resets Opus 5.5, Sonnet 5.5, and Haiku 5.5 subagents to `medium` effort; unsupported higher levels automatically clamp to the model's ceiling.
- **Tool restrictions**:
  - **Read-only specialists** (`analyst`, `reviewer`, `security-reviewer`, `supervisor`, `scout`): Set `disallowedTools: Write, Edit, NotebookEdit` and **omit `tools`**. Omitting `tools` preserves `Read`, `Grep`, `Glob`, `Bash`, and connected MCP servers (`mcp__*` needed by `why`/`analyze`) while strictly blocking file mutations.
  - **Write-capable specialists** (`architect`, `builder`, `debugger`, `refactorer`, `implementer`): Omit both `tools` and `disallowedTools` to inherit the full subagent tool pool.

### 2. Recommended Claude Code defaults

| Agent               | Mode          | Default `model` | Default `effort` | Role                                                       |
| :------------------ | :------------ | :-------------- | :--------------- | :--------------------------------------------------------- |
| `architect`         | Write-capable | `opus`          | `high`           | System architecture, module boundaries, design trade-offs  |
| `debugger`          | Write-capable | `opus`          | `high`           | Root-cause debugging, repros, runtime/test failures        |
| `reviewer`          | Read-only     | `opus`          | `high`           | Code review for bugs, regressions, and broken callers      |
| `security-reviewer` | Read-only     | `opus`          | `xhigh`          | Security boundaries, data-loss hazards, strict logic audit |
| `builder`           | Write-capable | `sonnet`        | `high`           | End-to-end feature, API, and UI implementation             |
| `refactorer`        | Write-capable | `sonnet`        | `high`           | Multi-file structural refactoring and dead-code removal    |
| `analyst`           | Read-only     | `sonnet`        | `high`           | Parallel codebase, log, spec, and MCP context synthesis    |
| `supervisor`        | Read-only     | `sonnet`        | `high`           | Requirement and acceptance-criteria verification           |
| `implementer`       | Write-capable | `sonnet`        | `medium`         | Fast parallel worker for bounded, non-overlapping slices   |
| `scout`             | Read-only     | `haiku`         | `high`           | Fast codebase file/symbol discovery                        |

### 3. Configure and write `~/.claude/agents/*.md`

1. Inspect existing `~/.claude/agents/*.md` if present, and read the canonical templates from `agents/claude/*.md`.
2. Ask the user via the structured-question tool whether to install/update `~/.claude/agents/*.md` from `agents/claude/*.md` with the defaults above, adjust global reasoning effort, or customize `model` (`opus` / `sonnet` / `haiku`) and `effort` (`low` / `medium` / `high` / `xhigh` / `max`) for specific agents.
3. Write the confirmed `~/.claude/agents/<name>.md` files, preserving each template's general-purpose `name`, `disallowedTools`, and prompt body while applying the chosen `model` and `effort`.
4. Remove `~/.claude/rules/loegg` if that legacy symlink exists. Never symlink anything into `~/.claude/rules/`.

---

## Step 2C. Antigravity Setup (`~/.gemini/config/agents/*.md`)

Antigravity custom subagents are Markdown files with YAML frontmatter discovered from `~/.gemini/config/agents/<name>.md` (or `<name>/agent.md`) globally and `.agents/agents/<name>.md` per workspace. Canonical templates live in `agents/antigravity/*.md` and install into `~/.gemini/config/agents/*.md`.

### 1. Subagent frontmatter rules (Antigravity spec)

- **`name`**: General-purpose lowercase identifier matching the shared 10-agent roster. Never prefix with `loegg-`.
- **`subagent` / `mainAgent`**: Set `subagent: true` so `invoke_subagent(TypeName: "<name>", ...)` can launch it, and `mainAgent: false` by default so `/agents` primary-agent selection stays uncluttered (flip to `true` only if the user explicitly wants to switch to that specialist as a primary session agent).
- **`model`**: Tier alias among `inherit`, `flash`, `flash_lite`, or `pro`. Concrete model IDs from `agy models` are rejected by the agent loader, and any `effort` frontmatter field is silently ignored (reasoning effort is controlled per session via `/effort` or `--effort`). In runtime, `pro` resolves to `gemini-4-hydrogen-tiered-xhigh` (`flash` -> `gemini-4-hydrogen-tiered-high`, `flash_lite` -> `gemini-3.5-flash-lite`), which is a lower model family than top-tier parent sessions (e.g., Gemini 4 Neon, Carbon, or Claude Opus). Default high-judgment specialists to `inherit` so they keep the parent session's model and effort; use `pro` only when the parent session runs on a lighter model, and use separate parent sessions (or an external orchestrator) when distinct concrete models or efforts are needed.
- **`commandExecutionPolicy`**: Set `sandbox` by default so shell commands inherit sandbox boundaries.
- **Explicit `tools` allowlist (critical)**:
  - Antigravity does **not** support `disallowedTools`, and omitting `tools` drops `write_file`, `edit_file`, and `run_command` from custom agents. Always declare `tools` explicitly.
  - **Read-only specialists** (`analyst`, `reviewer`, `security-reviewer`, `supervisor`, `scout`): `tools: [read_file, run_command, send_message, search_web]` — blocks `write_file` and `edit_file` structurally.
  - **Write-capable specialists** (`architect`, `builder`, `debugger`, `refactorer`, `implementer`): `tools: [read_file, edit_file, write_file, run_command, send_message, search_web]`.
  - **Do not list MCP or task-management tools** (`call_mcp_tool`, `list_resources`, `read_resource`, `manage_task`) in `tools`: Antigravity attaches them automatically, and placing unknown or misspelled component names in `tools` fails executor construction or hangs the subagent.

### 2. Recommended Antigravity defaults

| Agent               | Mode          | Default `model` | `mainAgent` | Role                                                       |
| :------------------ | :------------ | :-------------- | :---------- | :--------------------------------------------------------- |
| `architect`         | Write-capable | `inherit`       | `false`     | System architecture, module boundaries, design trade-offs  |
| `debugger`          | Write-capable | `inherit`       | `false`     | Root-cause debugging, repros, runtime/test failures        |
| `reviewer`          | Read-only     | `inherit`       | `false`     | Code review for bugs, regressions, and broken callers      |
| `security-reviewer` | Read-only     | `inherit`       | `false`     | Security boundaries, data-loss hazards, strict logic audit |
| `builder`           | Write-capable | `inherit`       | `false`     | End-to-end feature, API, and UI implementation             |
| `refactorer`        | Write-capable | `inherit`       | `false`     | Multi-file structural refactoring and dead-code removal    |
| `analyst`           | Read-only     | `inherit`       | `false`     | Parallel codebase, log, spec, and MCP context synthesis    |
| `supervisor`        | Read-only     | `inherit`       | `false`     | Requirement and acceptance-criteria verification           |
| `implementer`       | Write-capable | `flash`         | `false`     | Fast parallel worker for bounded, non-overlapping slices   |
| `scout`             | Read-only     | `flash`         | `false`     | Fast codebase file/symbol discovery                        |

### 3. Configure and write `~/.gemini/config/agents/*.md`

1. Inspect existing `~/.gemini/config/agents/*.md` and `~/.gemini/config/agents/*/agent.md` if present, and read the canonical templates from `agents/antigravity/*.md`. Flag duplicate `<name>.md` + `<name>/agent.md` definitions or unknown tool names in `tools`.
2. Ask the user via the structured-question tool whether to install/update `~/.gemini/config/agents/*.md` from `agents/antigravity/*.md` with the defaults above, change `mainAgent` or `commandExecutionPolicy`, or customize `model` (`inherit` / `flash` / `flash_lite` / `pro`) for specific agents.
3. Write the confirmed `~/.gemini/config/agents/<name>.md` files after user approval, preserving each template's `name`, verified `tools` allowlist, and prompt body while applying the chosen options.
4. Note that newly written global agents appear in `Available subagents` on the next Antigravity session (or verify primary agents with `agy agents` when `mainAgent: true`).

---

## Step 3. Workflow-to-Agent Roster (`loegg` Dispatch Defaults)

All three harnesses map **loegg** workflows onto the same general-purpose specialist names—omit per-call model overrides so each subagent runs with its configured binding:

- **OMP**: `task` with `agent`, omitting `model`.
- **Claude Code**: `Agent` with `subagent_type`, omitting `model`.
- **Antigravity**: `invoke_subagent` with `TypeName` and a descriptive `Role`, omitting `Model`. Use `Workspace: "branch"` (or `"share"`) when concurrent workers or build/interrogate runners need isolated working trees, and `Workspace: "inherit"` for read-only analysis or review.

| Workflow Slot                                     | Used By                                                  | Default Specialist Agents                                                                                                           |
| :------------------------------------------------ | :------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- |
| `arena runners` (Design / Review / Investigation) | `util/arena`, `action/architect`                         | `architect`, `security-reviewer`, `refactorer` (use `debugger` in place of `refactorer` for bug root-cause arenas)                  |
| `arena runners` (Build)                           | `util/arena` (Build mode)                                | `builder`, `refactorer`, `architect`                                                                                                |
| `arena cross-judge`                               | `util/arena` Phase 3, `util/decision-log`                | `security-reviewer` or `supervisor` (in single-vendor harnesses like Claude Code or Antigravity, disclose single-family limitation) |
| `analyze runners`                                 | `action/analyze`, `action/how`, `action/recall`          | `debugger`, `analyst`, `scout`                                                                                                      |
| `review runners`                                  | `action/review`, `action/ui-audit`, `action/interrogate` | `reviewer`, `security-reviewer`, `supervisor`                                                                                       |
| `parallel workers`                                | `playbooks/feature.md`, parallel implementation          | `implementer` (bounded slices), `builder` (complex slices)                                                                          |

If a workflow runs in a session where the specialist roster is not installed yet, fall back to the harness's built-in subagents (`scout`/`reviewer`/`task` in OMP, `Explore`/`general-purpose` in Claude Code, `research`/`self` or session-local `define_subagent` in Antigravity) and note that `/loegg global-setup` has not been run.

## Step 4. Save the loegg Config

Always save `~/loegnah/ai-kit/loegg/config.json` when setup finishes, even when the user keeps every default. A harness listed under `harnesses` is one the user has set up; create the directory if it is missing.

```json
{
  "harnesses": {
    "claude": {},
    "omp": {
      "slots": {
        "review runners": ["reviewer", "security-reviewer"]
      }
    }
  }
}
```

- **Keys**: `omp`, `claude`, `antigravity`. Add only the harnesses configured in this run, and keep the existing entries of the others. Remove a harness only when the user asks.
- **`slots`** (optional): workflow slots whose agents the user changed, as **agent names only** (never model identifiers). Slot names: `arena runners`, `arena build runners`, `arena cross-judge`, `analyze runners`, `review runners`, `parallel workers`. A slot that is not listed uses the default roster above.
- **Reading it**: a workflow applies the `slots` of the harness it runs in. When the file or the entry is missing, use the default roster.
- **Legacy files**: if `~/.agents/loegg/{omp,claude,antigravity}.md` exist, move their slot overrides into `slots`, then delete them after confirming with the user.

Confirm the active harness, verified specialist agents, and their `@<role>` (OMP), `model`/`effort` (Claude Code), or `model`/`tools` (Antigravity) bindings to the user.
