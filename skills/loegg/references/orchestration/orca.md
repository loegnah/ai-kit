# Orca

Read this when the session's orchestration skill is Orca's. That skill owns the commands and the worker lifecycle; follow it. This file adds only what loegg needs on top.

## Start a session

Write the brief to `.loegg/orchestration/<task-slug>/brief-<role>.md` at your worktree root (one file per session), starting with the `worker.md` and `references/roles/<role>.md` lines from `### Delegation Rules` in `../../SKILL.md`, then the task. Apply Step 1 of `../../action/repo-setup/SKILL.md` before the first write so git ignores it. Pass absolute paths, because a worker in another worktree has its own `.loegg/`:

```sh
orca orchestration worker-start --environment local --spec-file <brief> --task-title "<role>: <task>" --worktree current --agent <agent> --model <model> --effort <effort>
```

- The user chose the models in `config.json`, so always pass `--model`, even where the Orca skill says to add it only when the user named one.
- Use `--worktree current` for read-only roles and a single writer. Use `--worktree new-child --name <short-name>` for each concurrent writer. The new worktree starts without your uncommitted changes. When the task depends on them, save them first to a patch file in the same `.loegg/orchestration/<task-slug>/` folder (`git diff --binary HEAD`, plus copies of the untracked files), and make the first step of the brief to apply it; do not write into a worker's worktree yourself.
- Omit `--effort` when the config entry has none. Never pass `--effort` without `--model`, or either one with `--terminal`.

| Config key    | `--agent`     | `--model`                                                                                                                                               |
| :------------ | :------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `claude`      | `claude`      | Alias (`opus`, `sonnet`) or full ID.                                                                                                                    |
| `antigravity` | `antigravity` | ID without an effort suffix (`gemini-helium`) plus `--effort`. Orca 1.4.318 rejects `xhigh` for Neon, so pass `gemini-4-neon-xhigh` without `--effort`. |
| `omp`         | `omp`         | `@<role>`, or one `provider/model:level` entry from that role's pool.                                                                                   |

An OMP `@<role>` can hold several models. For a review, a competing candidate, or any other choice by family, read `modelRoles` in `~/.omp/agent/config.yml` and pass the entry of the family you want instead of `@<role>`: `@reviewer` can resolve to the same family that wrote the change.

The configured values are already checked, so do not replace one because a model list omits it. Only when Orca rejects a model or effort, list the accepted values with `orca agent models --agent <agent> --json`, use the closest one, and report the change.

## Collect the result

Let Orca wake you; do not poll. Read each report, then verify it per `### Delegation Rules` in `../../SKILL.md`. Name the model of each session in your report.
