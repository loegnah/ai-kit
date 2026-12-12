---
name: loegg-recall
description: "Reconstruct recent working context from session transcripts, live git/PR state, and the shared record, then return a tight current-state brief, or pick up one prior session's in-flight work. Invoked via `/loegg recall` or triggered when resuming work."
disable-model-invocation: true
---

# Recall

**Before you start or resume work, you rebuild the user's recent working context and hand back a tight capsule of where things stand now and what to do next.**

Keep it tight and on-topic. Read only what the in-scope threads need, then stop.

Your context lives in two records. Your own chat history holds what you did and decided. The shared record holds everything that happened around the same code under other names: the symptoms users keep reporting, the fixes that shipped and got reverted, the errors still firing in prod. That second record lives across source control, the issue tracker, chat and issue channels, long-form docs, and error tracking. A feature with a long bug tail keeps most of its story there, so don't reconstruct it from your transcripts alone.

### Hindsight first, transcripts as fallback

If **Hindsight** is available in this environment—either through connected `hindsight_*` MCP tools (e.g., `hindsight_search_pages`, `hindsight_read_page`, `hindsight_reflect`) or through a configured `hindsight` CLI (`hindsight memory recall` / `hindsight memory reflect` scoped to this project)—**always query Hindsight first** to reconstruct recent context, prior decisions, and recurring problems. Do not fan out over raw session transcripts when Hindsight is set up and answers the scope.

Fall back to reading harness transcripts directly only when:

- Hindsight is not installed or configured in this environment,
- Hindsight has no coverage for the requested window/topic, or
- the answer hinges on exact tool calls, raw output, or an unretained in-flight turn (including **Session pickup** of a specific prior session).

Transcripts live where your harness keeps them. Each file is JSONL. Find the active workspace's directory for your harness. If you can't tell which harness you are, check which of these exist for this workspace:

- **Cursor:** `~/.cursor/projects/<slug>/agent-transcripts/<uuid>/<uuid>.jsonl`. `<slug>` is the workspace path with the leading slash dropped and each "/" turned into "-" (`/Users/you/proj` becomes `Users-you-proj`).
- **Claude Code:** `~/.claude/projects/<slug>/<session-id>.jsonl`. `<slug>` is the workspace path with every character that isn't a letter or digit turned into "-" (`/Users/you/proj` becomes `-Users-you-proj`).
- **Pi:** `~/.pi/agent/sessions/--<slug>--/<timestamp>_<id>.jsonl`. `<slug>` is the workspace path with the leading slash dropped and each "/" turned into "-" (`--Users-you-proj--`).
- **Codex:** `~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl`, not grouped by workspace. Keep only files whose first line has `payload.cwd` equal to the workspace path.
- **OpenCode:** `~/.local/share/opencode/storage/`. Sessions are JSON files under `session/<project-id>/`, with their messages under `message/` and `part/`.
- **OMP:** `history://` lists registered session transcripts, or check `~/.omp/agent/sessions/` for persisted session JSONL files matching the active workspace.
- **Antigravity:** `~/.gemini/antigravity-cli/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` (complete copy: `transcript_full.jsonl`), not grouped by workspace. Keep only conversations whose metadata or opening turn matches the active workspace path.

1. Classify, then route. Recall loads working context across Hindsight / recent chats and the shared record before you act. If the user already gave you a full state capsule (paths, branch, the change), use it and skip the mining. If the user wants to resume or take over one specific prior session's in-flight work (a transcript, a pushed branch, a `docs/story/*/INTENT.md` or `PLAN.md`), follow **Session pickup** below instead of steps 2–6.
2. Lock the scope before searching. Pin the window ("recent" is a real range, default the last 7 days), the topic if named, and the workspace (default the active one. Never read another project's transcripts without being asked). State the scope back. Never quietly turn "all" into "recent N".
3. Query memory (Hindsight first) or mine chat history.
   - **When Hindsight is configured**: Run Hindsight search/recall/reflect first (via MCP or CLI, scoped to the active project/repo) to gather recent decisions, threads, and recurring issues. Skip raw transcript fan-out unless a specific gap requires raw log verification.
   - **Fallback (Hindsight unavailable or missing raw details)**: Spawn parallel read-only subagents using the `analyze runners` slot from `../global-setup/SKILL.md` (default `debugger`, `analyst`, `scout`, or `~/.agents/loegg/{omp,claude,antigravity}.md` override; built-in read-only subagents if uninstalled), omitting per-call `model`, each taking a slice of the corpus. Tell every subagent to order candidates by real modification time (`ls -t`) and never by UUID name, grep the topic first and then read only the matching chats and only their relevant regions, and skip the current chat plus obvious noise (subagent, eval, and test chats). Each returns the same schema, one block per chat: topic, the user's goal, decisions, open threads, struggles and corrections, and artifacts (PRs, tickets, branches), each citing the chat UUID. For one or two chats, skip the fan-out and search directly. The raw transcripts stay in the subagents. The main thread gets only their findings.
4. Sweep the shared record whenever the topic names a feature, file, subsystem, area, or bug. This is the default, not a judgment call, and "my work on X" does not exempt it. Sweep it directly: one investigator per connected source (source control via git/`gh`, plus matching MCPs), steered to "what's the current state, what's been tried and didn't hold, and what are users still reporting". Run them in parallel with the chat-history mining. Posture: one investigator per source, null results are findings, skip an unavailable MCP and say so. Fold what comes back into the brief. Skip this step only for pure activity recall with no named target ("what did I do this week"), where your own history and live state are the entire answer.
5. Verify against live state. Take the PRs, branches, and tickets that the mining and the sweep surfaced and check them with `git` and `gh`. When the answer hinges on what an agent actually did (the tools it ran, files it read, errors it hit), read the full transcript, not just a trimmed local copy.
6. Write the brief to the contract below. Group by thread. Stay on the named topic.

## Output contract

Lead with the capsule, then the thread status, then the problems, then the next move. Deeper detail goes below or gets cut.

- **Capsule.** At most 5 bullets. What this work is and where it stands overall.
- **Threads.** One line each, prefixed with exactly one status tag: `[merged #N]`, `[open PR #N]`, `[in flight <branch>]`, `[verified, uncommitted]`, `[reverted #N]`, or `[planned, not started]`. A thread with no tag is not done yet, so tag it.
- **Problems.** At most 5, the recurring ones. Include the symptoms users keep reporting and any fix that shipped and was reverted, so the next attempt starts where the last one failed.
- **Next move.** The single most useful next action, concrete.

An adjacent feature or ticket stays out unless it blocks this one. When the capsule and thread lines outgrow a screen, cut detail before you cut threads. Write the brief following `../../SKILL.md` (`## Writing the reply`), cite chat findings by UUID and shared-record findings by their source (PR #, ticket ID, chat permalink, error-tracker issue), and sanitize private context before any public output.

**Reply:** the brief, to the contract above.

## Session pickup

**You own the resume point. Read the prior trail; do not redo it.** The complement to `../../playbooks/pause-safely.md`.

1. Locate the prior trail: the transcript in the active workspace's session directory (locations above; never glob other projects), a pushed branch, a resume note, an `INTENT.md` or `PLAN.md` (find the story folder in the `## Story` section of `docs/INDEX.md`; read the plan's `## Paused` section first), or a decision log (`../../util/decision-log/SKILL.md`). Read the overview and last messages first, then scan back for decision points. Parse a long transcript in a read-only subagent and keep only the reduced timeline in the main thread (**Guard the Context Window** in `../../SKILL.md`).
2. Reconstruct operational state: branch and worktree, what already landed (`git log`, `git diff` against the base), open todos, unchecked `PLAN.md` boxes, and decisions made. The prior trail is authoritative input. Resist the urge to re-derive it.
3. Diff done vs. pending and name the resume point. Do not re-run completed work or the prior repro from scratch.
4. Verify the inherited claims that the remaining work depends on against the real artifact (**Prove It Works** in `../../SKILL.md`). A passing prior self-report is not proof. If a decision log exists, append a `start` row for this run.
5. Route the remaining work to the matching playbook in `../../SKILL.md` and pick the verdict: continue execution, ship a finished result, ratify or override a prior conclusion, or postmortem a failed run. The routed playbook owns the rest.

**Pickup reply:** where the prior agent stopped, what you inherited vs. redid (ideally nothing redone), which inherited claims you re-verified, the resume point, and the routed playbook.
