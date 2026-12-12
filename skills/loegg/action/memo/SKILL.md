# Memo

Keep disposable notes for the current worktree in `.loegg/memo/`: scratch thoughts, work logs, anything the user may delete at any time. Memos are never committed, never shared across worktrees, and never cited as project documentation (use `../doc/SKILL.md` for knowledge that should last).

Run with `/loegg memo [text]`, `/loegg memo list`, `/loegg memo show <name or keyword>`, or `/loegg memo delete <name or keyword>`.

Resolve `.loegg/memo/` from the root of the current worktree (`git rev-parse --show-toplevel`).

## Before the first write

Run `git check-ignore -q .loegg/memo/probe.md`. If it does not exit 0, apply Step 1 of `../repo-setup/SKILL.md` (append `.loegg/` to `.gitignore`) and say so in the reply before writing anything.

## Write

- **New memo** (default): create `.loegg/memo/YYMMDD-HHMM-<slug>.md`, where `<slug>` is 2–4 lowercase ASCII words from the topic. Start the file with `# <title>`, then the content.
- **Append**: when the user names an existing memo or says to continue one ("이어서", "거기에 추가"), append to that file under a `## YYYY-MM-DD HH:MM` heading instead of creating a new one.
- **Content**: store the user's text as given. With no text ("방금 한 거 메모해둬"), write a short work log of this session: goal, what was done, current state, and next step, each with the file paths or commands involved.

## Read and delete

- `list`: show each memo's file name and title, newest first.
- `show`: print the matching memo. If several match, list them and ask which one.
- `delete`: list the matching files, then delete them only after the user confirms. Never delete memos the user did not name.

## Reply

Name the memo file written, appended, shown, or deleted, in one or two lines.
