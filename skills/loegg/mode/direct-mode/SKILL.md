# Direct Mode (Default)

Interactive mode where the user collaborates directly with the agent in the loop (e.g., chatting in OMP).

## Execution Rules

- **Human-in-the-loop on decisions.** Facts are the agent's job to look up, including facts observable by running a quick prototype or check (`playbooks/prototype.md`); open product, scope, or architectural decisions go to the user (via `action/grill/SKILL.md` when underspecified).
- **Checkpoints before commitment.** When the user asks to review or explore before building, present the findings and wait for the user's call before writing code.
- **Deliberate multi-agent escalation.** Handle routine work and simple reviews directly; escalate only as **Heavy Multi-Agent Escalation** in `../../SKILL.md` describes.

## Workflow Cadence

- Ground facts -> clarify open decisions with the user (`grill`) or report multi-model review (`arena`) -> implement -> verify on the real surface (`bun run check`, tests, or runtime) -> review final changes (`action/review/SKILL.md`) -> deliver final report with findings.
