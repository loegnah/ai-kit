# Loegg Help

Answer questions about **loegg** and draft prompts the user can copy and send.

- For a help question, do **not** start the actual task. Spawning subagents and running playbooks spends tokens, so explain the workflow and provide a prompt for the user to send.
- If the user invoked `/loegg help` with a real task request rather than a question, read `../../SKILL.md` (`loegg`) and run the task.
- When the user asks how to phrase a request or which workflow fits, recommend the matching action or playbook and adapt a prompt from `references/recipes.md` to their task. When the task needs a deep result, point to `/loegg sharpen <prompt>`.

## How loegg works

- **Entrypoint**: `../../SKILL.md` (`loegg`) orchestrates execution modes, one-shot actions, utilities, playbooks, and principles.
- **Execution Modes (`mode/`)** — internal loop posture (not called directly as standalone skills):
  - **Direct Mode (Default)**: `../../mode/direct-mode/SKILL.md` — interactive mode where the user collaborates turn-by-turn with the agent.
  - **Agent Mode (Autonomous)**: `../../mode/agent-mode/SKILL.md` — autonomous mode where the agent resolves forks and drives the task to completion on its own (invoked via `/loegg agent <task>`).
- **Principles and subagents**: `../../SKILL.md` names each principle and when it applies; `../../references/principles.md` holds the full rules. Every subagent and session reads `../../worker.md` first; role prompts for sessions are in `../../references/roles/`.
- **Delegation**: `scout` and `analyst` run as subagents. Every other role runs in a new agent session on the harnesses chosen in `/loegg global-setup`, mixing model families. loegg follows the orchestration skill available in the session; when there is none, it asks how to proceed.
- **Completion order**: File-changing workflows finish with implementation -> verification -> read-only review -> final report.

## Directly Callable Actions (`action/`)

Can be invoked one-shot via `/loegg <action>` or triggered during a workflow:

- **`global-setup`** (`../global-setup/SKILL.md`): Machine-wide setup. Choose the harnesses loegg may open sessions on and the model and effort per role, saved to `~/loegnah/ai-kit/loegg/config.json`, and install the `scout` and `analyst` subagents (`/loegg global-setup`).
- **`repo-setup`** (`../repo-setup/SKILL.md`): Setup for the current repository only. Bring it to loegg's baseline: append `.loegg/` and the detected stack's common entries to `.gitignore`, never rewriting existing lines (`/loegg repo-setup`). A bare `/loegg setup` asks which of the two you mean.
- **`help`** (`help/SKILL.md`): Explain loegg usage and suggest prompts (`/loegg help`).
- **`sharpen`** (`sharpen/SKILL.md`): Rewrite a prompt deeper, not bigger (professional's extras, raw material, methods, outside check) and return it without doing the task (`/loegg sharpen <prompt>`).
- **`reframe`** (`reframe/SKILL.md`): Teach the expert words for what the user is building, with terms borrowed from neighboring fields and every cited source checked, then rewrite their description with them (`/loegg reframe <description>`).
- **`propose`** (`propose/SKILL.md`): Study a project without editing it and propose ranked, evidence-backed work in the scopes you select: `refactor`, `improve`, `fix`, `feature`, or `all`. Asks for the scope when you name none, and runs only when you ask for it, by name or in plain words. Add "깊게" to have other models refute the candidates (`/loegg propose [scope...] [target] [focus]`).
- **`grill`** (`grill/SKILL.md`): Stress-test plans and resolve open design decisions in frontier rounds before building (`/loegg grill`).
- **`architect`** (`architect/SKILL.md`): Sketch caller usage, types, signatures, and module boundaries before writing implementation code, comparing two candidate shapes, via `arena` when the design is large or contested (`/loegg architect [target]`).
- **`analyze`** (`analyze/SKILL.md`): Ask multiple read-only sessions on different model families the exact same bug-cause or codebase analysis question in parallel, then have the main agent fact-check and synthesize a single answer (`/loegg analyze <question>`).
- **`how`** (`how/SKILL.md`): Explain how code or a subsystem works (`/loegg how <question>`).
- **`why`** (`why/SKILL.md`): Investigate historical motivation and design rationale across git, PRs, issues, docs, and MCPs with strict confidence tiers (`/loegg why <question>`).
- **`teach`** (`teach/SKILL.md`): Explain how and why a subsystem works (`/loegg teach <topic>`).
- **`show-me`** (`show-me/SKILL.md`): Use inline views for quick explanations, or Archify when a detailed diagram needs to preserve important relationships or be shared (`/loegg show-me [topic]`).
- **`archify`** (`archify/SKILL.md`): Go straight to a reproducible, verified diagram artifact using the bundled Archify (`/loegg archify [topic]`).
- **`statechart`** (`statechart/SKILL.md`): Model-check state transitions and show rule-violation paths with the bundled pstack checker (`/loegg statechart [spec or behavior]`). Reuses shared tools and asks before downloading anything.
- **`blast-radius`** (`blast-radius/SKILL.md`): Investigate downstream breakage (`/loegg blast-radius [target]`).
- **`interrogate`** (`interrogate/SKILL.md`): Adversarial review (`/loegg interrogate [target]`).
- **`benchmark-checklist`** (`benchmark-checklist/SKILL.md`): Vet performance measurements (`/loegg benchmark-checklist`).
- **`recall`** (`recall/SKILL.md`): Reconstruct recent working context, or pick up a specific prior session's in-flight work (`/loegg recall [topic]`).
- **`memo`** (`memo/SKILL.md`): Keep disposable, uncommitted notes and work logs for the current worktree in `.loegg/memo/` (`/loegg memo [text]`, `list`, `show <name>`, `delete <name>`).
- **`reflect`** (`reflect/SKILL.md`): Review session learnings (`/loegg reflect`).
- **`skill`** (`skill/SKILL.md`): Create, capture from the current session, or update a project workflow skill following Agent Skills conventions; checks existing skills first to update before creating (`/loegg skill [name or topic]`).
- **`correct`** (`correct/SKILL.md`): Find mistakes agents keep repeating in this repo and make each one impossible through architecture, types, lint, or tests (`/loegg correct`).
- **`review`** (`review/SKILL.md`): Review current staged, unstaged, and non-ignored new files without editing (`/loegg review`). For independent reviews, use `/loegg review 깊게`; the agent picks how many reviewers and which angles each covers, then merges verified findings. An explicit file or comparison range overrides the default scope.
- **`simplify`** (`simplify/SKILL.md`): Simplify recently changed code without behavior change; `refactorer` session by default, main agent with `fast` (`/loegg simplify [fast] [scope]`).
- **`ui-audit`** (`ui-audit/SKILL.md`): Read-only UI, accessibility, state-completeness, and AI-slop audit of pages, components, or live URLs (`/loegg ui-audit [target]`).
- **`doc`** (`doc/SKILL.md`): Distill reusable session knowledge into `docs/design/`, `docs/rule/`, `docs/guide/`, `docs/note/`, `docs/story/`, or `docs/GLOSSARY.md` (`/loegg doc [category]`; also accepts `docs`). Keeps `docs/INDEX.md`, the one index a reader opens instead of searching `docs/`.
- **`doc-doctor`** (`doc-doctor/SKILL.md`): Diagnose an existing docs layout against the `doc` taxonomy (misplaced docs, folders outside it, missing `docs/INDEX.md`), propose a migration table, and apply it with every reference rewritten after approval (`/loegg doc-doctor [path]`; also accepts `docs-doctor`).

## Execution Utilities (`util/`)

Internal helper protocols attached to a task (not called standalone without a task):

- **`arena`** (`../../util/arena/SKILL.md`): Run the same prompt across multiple models in parallel (for root-cause debugging, Q&A analysis, pre-work review, design, or implementation), pick the strongest base, and graft the best parts from the rest. Triggered by adding depth/multi-angle keywords ("다각도로", "다양한 관점", "심층", "심화", "빡세게", "깊게", `arena`) to any request.
- **`decision-log`** (`../../util/decision-log/SKILL.md`): Append-only TSV decision trail for long, autonomous, or multi-phase work, audited against the transcript and reviewed by a different model family before hand-back. Applied automatically in Agent Mode and by playbooks that name it.

## Playbooks (`playbooks/`)

Full task workflows selected automatically during `/loegg <task>` or `/loegg agent <task>`:

- **`investigation`** (`../../playbooks/investigation.md`): Read-only question answered with cited evidence through `how` / `why` / `analyze`, with no code change.

- **`feature`** (`../../playbooks/feature.md`): New or changed behavior built from a clear domain data shape.
- **`bug-fix`** (`../../playbooks/bug-fix.md`): Reproduce, trace root cause with runtime evidence, and ship the minimal fix.
- **`refactoring`** (`../../playbooks/refactoring.md`): Behavior-preserving structural improvement held against a pinned contract.
- **`perf-issue`** (`../../playbooks/perf-issue.md`): One-off performance bottleneck trace and fix against a vetted baseline.
- **`prototype`** (`../../playbooks/prototype.md`): Throwaway sketch to settle a visual or empirical fork before building.
- **`hillclimb`** (`../../playbooks/hillclimb.md`): Iterative keep-or-revert optimization loop against a frozen metric harness.
- **`multi-phase-plan`** (`../../playbooks/multi-phase-plan.md`): Decompose large cross-cutting work into verifiable phases.
- **`figure-it-out`** (`../../playbooks/figure-it-out.md`): Fallback when no playbook fits, or for large cross-cutting work: design a bespoke auditable workflow, then run it.
- **`pause-safely`** (`../../playbooks/pause-safely.md`): Stop cleanly with a `wip:` commit and a resume note; resume via `recall`.
