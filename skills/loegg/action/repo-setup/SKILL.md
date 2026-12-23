# Repo Setup

Bring the current repository to loegg's baseline setup. Run with `/loegg repo-setup`. Today the baseline is the `.gitignore` alone. Every step appends what is missing and never rewrites, reorders, or removes existing lines, so a rerun changes nothing. Do not commit; report the diff.

Work at the root of the current worktree (`git rev-parse --show-toplevel`). Stop if it is not a git repository.

## Step 1. Ignore `.loegg/`

`.loegg/` at the worktree root holds every temporary file loegg keeps: never committed, and safe to delete at any time. Each writer owns one folder:

| Folder                  | Writer                                                         |
| :---------------------- | :------------------------------------------------------------- |
| `.loegg/memo/`          | `../memo/SKILL.md`                                             |
| `.loegg/audit/`         | `../../util/decision-log/SKILL.md`                             |
| `.loegg/resume/`        | `../../playbooks/pause-safely.md`                              |
| `.loegg/prototype/`     | `../../playbooks/prototype.md`                                 |
| `.loegg/architect/`     | `../architect/SKILL.md`                                        |
| `.loegg/statechart/`    | `../statechart/SKILL.md`                                       |
| `.loegg/archify/`       | `../archify/SKILL.md`                                          |
| `.loegg/show-me/`       | `../show-me/SKILL.md`                                          |
| `.loegg/orchestration/` | session briefs and patches (`../../references/orchestration/`) |

Every writer applies this step before its first write and names any `.gitignore` change in its reply. Outside a git repository, use `.loegg/` in the working directory and skip this step.

1. If `git check-ignore -q .loegg/memo/probe.md` exits 0, an existing rule already covers it. Skip this step.
2. Otherwise append to the root `.gitignore`, creating the file if needed:

   ```gitignore
   # loegg worktree-local scratch; never committed
   .loegg/
   ```

3. If `git ls-files .loegg` prints anything, files under `.loegg/` are already tracked and the rule will not untrack them. Report them and ask before running `git rm -r --cached .loegg`.

## Step 2. Add common ignore rules

Add entries only for what the repository actually contains:

| Detect                                            | Candidate entries                                                                         |
| :------------------------------------------------ | :---------------------------------------------------------------------------------------- |
| always                                            | `.DS_Store`, `.env`, `.env.local`, `.env.*.local`                                         |
| `package.json`                                    | `node_modules/`, plus the build output dir the scripts name (`dist/`, `.next/`, `build/`) |
| `pyproject.toml`, `requirements*.txt`, `setup.py` | `__pycache__/`, `.venv/`, `*.pyc`                                                         |
| `Cargo.toml`                                      | `target/`                                                                                 |
| other manifests                                   | the stack's dependency and build output dirs                                              |

For each candidate:

1. Drop it if `git check-ignore -q <path>` already reports it ignored.
2. Drop it if `git ls-files -ci --exclude='<pattern>'` prints anything: those files are tracked on purpose, and the rule would hide new ones beside them. Name it under "skipped" with the matching files.
3. Append the rest to `.gitignore` under one short comment per group.

## Reply

List the lines appended to `.gitignore`, the candidates skipped with their reason (already ignored, tracked files), and any tracked `.loegg/` files still waiting on the user.
