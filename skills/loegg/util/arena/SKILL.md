# Arena

Execution utility attached to a task step: run the exact same prompt across multiple models in parallel, pick the single strongest result as the **Base**, graft the sharpest missing pieces from the others into it, and have the main agent verify and deliver one coherent result.

Use **arena** when:

- **User requests depth or multiple angles**: The user attaches a heavy, deep, or multi-perspective signal ("다양한 관점/시각에서", "다각도로", "심층", "심화", "빡세게", "깊게", `arena`) to a bug investigation, question/analysis, review, design, or implementation request. Plain requests without a depth signal stay in the main agent unless the next rule applies.
- **Agent judges it necessary**: Even without an explicit keyword, you judge that a single attempt or single perspective at a high-stakes root-cause hunt, review, design, or implementation risks locking in the wrong shape or missing subtle failure modes.
- **Exception, change review**: `action/review/SKILL.md` chooses its own reviewers per angle and merges by union. Use arena there only when the user names `arena` or wants the same review prompt compared across models.

Open a todolist with one entry per phase (`Frame`, `Fan out`, `Pick a base`, `Graft & verify`, `Deliver`) before launching subagents.

## Phase 1: Frame

Every candidate receives the **exact same prompt**, so the prompt is the contract.

1. **State the target artifact**:
   - **Investigation / Review / Analysis mode** (default for Q&A, root-cause bug analysis, or pre-work review): Read-only analysis or critique—surfacing root causes, architectural fit, failure modes, edge cases, and simpler alternatives.
   - **Build / Design mode**: Competing code implementations or type/architecture sketches.
2. **Package shared grounding**: Gather the relevant files, context, and intent so every runner starts from the same facts.
3. **Derive the rubric**: Define 3–5 concrete, gradeable criteria for what a great result looks like on _this_ task (e.g., codebase accuracy, root-cause depth, feasibility, minimal surface area). Only the main agent (and optional cross-judge) sees the rubric; candidates see only the task prompt.
4. **Pick the runners**: Use the workflow slot named by the calling action (`review runners` for `action/interrogate/SKILL.md`); otherwise use `arena runners` (or `arena build runners` in Build mode) from the Workflow-to-Agent Roster in `action/global-setup/SKILL.md` (applying any agent-name overrides in `~/.agents/loegg/{omp,claude,antigravity}.md` if present). Dispatch by **agent name only** and omit per-call `model` parameters so each harness resolves its configured role/tier binding. Do not substitute another workflow slot when an override file omits the selected slot—fall back to the default roster for that slot. Run at least 2 candidates; if the specialist roster is not installed in the active harness, fall back to the harness's built-in subagents (`scout`/`reviewer`/`task` in OMP, `Explore`/`general-purpose` in Claude Code, `research`/`self` in Antigravity) and disclose the setup/diversity limit. Investigation / Review runners are read-only, unless the calling action requires execution (for example `action/interrogate/SKILL.md` adversaries run repros); then give each runner an isolated workspace per step 5 and forbid edits to the real tree. In multi-provider setups (e.g., OMP `@<role>` pools), distinct roles draw from configured model families; in single-vendor harnesses (Claude Code, Antigravity), run distinct specialist roles and disclose the single-family diversity limit.
5. **Isolate workspaces (Build mode only)**: When candidates write files, give each candidate an isolated workspace (`Workspace: "branch"` or `"share"` in Antigravity, or an isolated git worktree / `/tmp/arena-<slug>/candidate-<n>/`). In Investigation / Review mode, spawn candidates as read-only subagents.

## Phase 2: Fan out

Spawn all N subagents concurrently in a single tool call with:

- The identical task prompt and shared grounding context.
- Instructions to produce the artifact (review or code) plus a short rationale naming alternatives or risks considered and rejected.

If a candidate fails or produces empty output, proceed with the remaining candidates and note the dropout.

## Phase 3: Pick a base

Read every candidate's output end to end before choosing.

1. Score each candidate against the Phase 1 rubric criterion by criterion (optionally alongside a read-only cross-judge subagent from the `arena cross-judge` slot in `action/global-setup/SKILL.md`—default `security-reviewer` or `supervisor`, or `~/.agents/loegg/{omp,claude,antigravity}.md` override—omitting per-call `model`). In multi-provider setups, prefer a judge role backed by a different model family from the parent; in single-vendor harnesses (Claude Code, Antigravity), either run the independent specialist judge and disclose the single-family scope, or skip the judge, pick the Base alone, and say so. Spawn the judge only after every candidate has finished. Agreement on the Base confirms the pick; disagreement means one of you is biased or the rubric was ambiguous, so read both rationales before deciding.
2. **Pick one winning candidate as the Base.** Never average diverging candidates together.
   - In **Investigation / Review mode**, pick the analysis with the most accurate mental model of the codebase, the deepest root-cause evidence, and the highest-signal critique.
   - In **Build mode**, pick the candidate with the cleanest boundary and smallest maintainable surface.

## Phase 4: Graft & main agent review

Walk each losing candidate once more to extract only what the Base missed (typically 1–2 sharp points or edge cases per candidate):

1. **Fact-check against the codebase**: As the lead agent, verify both the Base's claims and any candidate grafts against actual code. Discard false alarms, nitpicks, or hallucinated constraints.
2. **Graft by hand**: Fold valid insights from the other models directly into the Base so the final artifact reads under **one coherent mental model**, not a stitched checklist.
   - If all candidates converged on the same conclusion, note the consensus—no graft is needed.
   - If candidates wildly diverged because the prompt was underspecified, re-frame Phase 1 or surface the core decision to the user via `action/grill/SKILL.md`.

## Phase 5: Deliver

If verification of the synthesized result finds a problem the arena missed, do not paper over it. Either Phase 1 framing was wrong (re-frame and re-run) or a candidate caught it and the graft was missed (return to Phase 4).

Every delivery includes a synthesis note: the Base and why, the cross-judge's verdict (or that it was skipped and why), each graft with its source candidate, what was rejected and why, convergence or dropouts, and the verification result.

- **In Investigation / Review mode**: Present the synthesized answer/analysis/review to the user, structured clearly (key conclusions or root cause, blockers/risks, tradeoffs requiring user decision, and a brief note on which model served as Base, what was grafted from others, and what was dismissed).
- **In Build mode**: Run verification on the synthesized code (`bun run check`, tests, or runtime) before reporting completion alongside the synthesis summary.
