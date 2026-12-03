---
name: loegg-reframe
description: "Teach the expert words for what the user is building, borrow words from neighboring fields that solved the same problem, then rewrite their description with them. Returns the description and does not do the task. Invoked via `/loegg reframe <description>` or when the user asks for the expert terms for what they are building."
disable-model-invocation: true
---

# Reframe

Teach the user the expert words for what they are building, then rewrite their description with them. Return the description. Do not start the task. When the words are already right and the task needs more depth, use `sharpen` instead.

## When it runs

- The user calls `/loegg reframe <description>` or asks in words ("이거 업계에서 뭐라고 불러?", "전문 용어로 다시 써줘", "이 분야 용어부터 알려줘").
- Never run or suggest it on your own judgment.

If the user gave no description, use the last task request in the conversation. If there is none, ask for it.

## Steps

Start from the user's own files, code, and description, not a summary.

If the description could name more than one problem, first list the two or three problems it could be, each with the one term that names it and the sign that tells it apart from the others. Then teach the words for the most likely one and say why you picked it.

1. Give 8 to 12 terms, ranked by how much each would change what gets built. For each, give the word and its meaning in one plain sentence, the part of the description it names, one real project, paper, or system that uses it that way with a link, and what it lets the user ask an agent for.
2. Pick 2 or 3 neighboring fields that solved the same shape of problem under other names. For each, say what carries over, where the analogy breaks, and which terms come back.
3. Name what the user did not mention but should care about.
4. Rewrite the description with the new words.

Open every link and confirm it uses the term that way. Cut any citation you cannot confirm. No padding.

**Reply:** write in the user's language and keep each term in its original form beside the explanation. End with the rewritten description in one fenced block the user can copy, for example into `/loegg sharpen` or `/loegg <task>`.
