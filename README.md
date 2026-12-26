# Loegnah AI KIT

A skill kit for orchestrating and managing AI agent workflows.

## Skills

- **loegg**: Agent style and workflow orchestrator (`global-setup`, `repo-setup`, `help`, `grill`, `analyze`, `review`, `ui-audit`, `doc`, `skill`, `direct-mode`, `agent-mode`, `arena`)
- **dev-lgnh**: Developer workflows (`refactor`, `skill-sync`, `eli5`, `meta-prompt`)
- **git-lgnh**: Git automation and repository maintenance (`commit`, `commit-fast`, `branch`, `branch-name`, `conflict`, `rebase`)
- **brain-lgnh**: Second brain knowledge capture and retrieval (`capture`, `capture-daily`, `capture-guide`, `query`, `upsert`)
- **lang-lgnh**: Translation, Korean text humanizing, and language learning workflows (`humanize`, `to-eng`, `to-kor`, `to-eng-learn`, `to-kor-learn`). Translation modes share `skills/lang-lgnh/catalog/translate.md`: ordinary modes output only the translation; learning modes add 1–3 key points. Files are modified only when saving or applying the translation is explicitly requested.

## External Sources & Credits

This kit integrates and adapts skills from the following open-source projects:

- **[Superpowers](https://github.com/obra/superpowers)** (`@obra`)
  - AI-native software development methodology (TDD, systematic debugging, brainstorming, plan execution, subagent-driven development)
  - Adapted into `skills/loegg/`
- **[Matt Pocock's Skills](https://github.com/mattpocock/skills)** (`@mattpocock`)
  - Engineering & productivity workflows (`grill-me`, `code-review`, `claude-handoff`, `write-a-prd`, `tdd`, etc.)
  - Adapted into `skills/loegg/`
- **[Pstack](https://github.com/backnotprop/pstack)** (`@backnotprop`)
  - Composable engineering playbooks, multi-model panels (`architect`, `arena`, `interrogate`), and engineering principles
  - Adapted into `skills/loegg/`
- **[Im Not AI](https://github.com/epoko77-ai/im-not-ai)** (`@epoko77-ai`)
  - Korean AI text detection, humanization rules, taxonomy, and verification scripts (`humanize-korean`)
  - Integrated into `skills/lang-lgnh/catalog/humanize-korean.md`
- **[Hallmark](https://github.com/nutlope/hallmark)** (`@nutlope`)
  - Anti-AI-slop web UI design system, 50 material themes, browser render/static linter (`sloplint`), and redesign/audit workflows
  - Adapted into `skills/loegg/` (`ui-audit`)
- **[improve](https://github.com/shadcn/improve)** (`@shadcn`), **[Compound Engineering](https://github.com/EveryInc/compound-engineering-plugin)** (`@EveryInc`), **[Bug Hunter](https://github.com/codexstar69/bug-hunter)** (`@codexstar69`)
  - Read-only codebase advice, grounded ideation with adversarial filtering, and refutation-based bug review
  - Adapted into `skills/loegg/` (`propose`)

The `*-lgnh` runners do not keep copies of external skills. loegg's originals are git clones in the gitignored `.upstream/` (`bun run .agents/skills/update-loegg/scripts/upstream.ts fetch`), and the original versions it last took are pinned in [`.agents/skills/update-loegg/upstream.json`](./.agents/skills/update-loegg/upstream.json). Which loegg file came from which original: [`docs/note/loegg-upstream.md`](./docs/note/loegg-upstream.md).
