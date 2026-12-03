# Validation prompts

Replace each `<placeholder>` before sending. Run each prompt in a fresh subagent with no context from the authoring session.

## 1. Discovery

Checks that the frontmatter alone routes correctly.

> I am building an Agent Skill based on the agentskills.io spec. Agents will decide whether to load this skill based entirely on the YAML metadata below.
>
> ```
> name: <name>
> description: <description>
> ```
>
> Based strictly on this description:
>
> 1. Generate 3 realistic user prompts that you are 100% confident should trigger this skill.
> 2. Generate 3 user prompts that sound similar but should NOT trigger this skill.
> 3. Critique the description: Is it too broad? Suggest an optimized rewrite.

Pass when every trigger prompt is one the skill should own and every near-miss is excluded by the description.

## 2. Logic

Finds steps where the agent must guess.

> Here is the full draft of my SKILL.md and the directory tree of its supporting files.
>
> ```
> <directory tree>
> ```
>
> <SKILL.md contents>
>
> Act as an autonomous agent that has just triggered this skill. Simulate your execution step-by-step based on a request to <realistic task>.
>
> For each step, write out your internal monologue:
>
> 1. What exactly are you doing?
> 2. Which specific file/script are you reading or running?
> 3. Flag any Execution Blockers: Point out the exact line where you are forced to guess or hallucinate because my instructions are ambiguous.

Pass when no execution blocker remains.

## 3. Edge cases

Finds failure states and missing fallbacks.

> Now, switch roles. Act as a ruthless QA tester. Your goal is to break this skill.
> Ask me 3 to 5 highly specific, challenging questions about edge cases, failure states, or missing fallbacks in the SKILL.md. Focus on:
>
> - What if <a bundled script> fails?
> - What if the user's setup contains <an unsupported configuration>?
> - Are there implicit assumptions I made about the user's environment?
>
> Do not fix these issues yet. Just ask me the numbered questions and wait for me to answer them.

Answer each question from the repo and the skill's purpose. Ask the user only for product or scope decisions that no check can settle.

## 4. Architecture refinement

Shrinks the main file and adds error handling.

> Based on my answers to your edge-case questions, rewrite the SKILL.md file, strictly enforcing the Progressive Disclosure design pattern:
>
> 1. Keep the main `SKILL.md` strictly as a high-level set of steps using third-person imperative commands.
> 2. If there are dense rules, large templates, or complex schemas currently in the file, remove them. Tell me to create a new file in `references/` or `assets/`, and replace the text in `SKILL.md` with a strict command to read that specific file only when needed.
> 3. Add a dedicated Error Handling section at the bottom incorporating my answers about <the edge cases>.

Review the rewrite yourself before applying it. Keep repo conventions that the rewrite drops.
