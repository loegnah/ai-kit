# loegg 외부 출처 목록

## Context / Situation

`skills/loegg/`는 다른 스킬을 읽거나 실행하지 않는다(`AGENTS.md`의 LOEGG SELF-CONTAINMENT). 외부 기능은 loegg 파일로 옮겨 쓴다. 스크립트·데이터는 액션 옆 `vendor/`에 복사하고 출처·버전을 그 액션의 `SKILL.md`에 적는다. 지침만 옮긴 파일에는 출처 기록이 없어서 이 노트가 전체 목록을 맡는다. 2026-12-05에 확인했다.

## Key Tip

외부에서 새로 가져오거나 `vendor/`를 갱신하면 이 표도 같이 고친다.

### vendor 복사본

| loegg 경로                  | 출처                                                     | 버전                | 변경                                  |
| :-------------------------- | :------------------------------------------------------- | :------------------ | :------------------------------------ |
| `action/archify/vendor/`    | `archify.si` (`skills-lock.json`의 `archify`)            | 3.3.2               | 원본 그대로                           |
| `action/statechart/vendor/` | `backnotprop/pstack` `statechart`                        | 0.15.50 @ `eb55343` | `scripts/test/`, Codex `agents/` 제외 |
| `action/ui-audit/vendor/`   | `Nutlope/hallmark` `scripts/sloplint.mjs`, `photos.json` | 2.0.0               | 원본 그대로                           |

### 지침 이식

출처 버전은 기록되지 않았다. pstack 항목은 `a2de2e2`(2026-10-21) 이후 `skills/dev-lgnh/catalog/pstack/`에서 옮긴 뒤 loegg 구조에 맞게 고쳤다.

| loegg 경로                                                                                                                                                 | 출처                                                                                                                                                                 | 정도                   |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------- |
| `SKILL.md`의 `Non-negotiables`, `Principles`, `Playbooks` 뼈대                                                                                             | pstack `poteto-mode`, `principle-*`                                                                                                                                  | 재구성                 |
| `SKILL.md`의 `Comments`                                                                                                                                    | pstack `no-comments`                                                                                                                                                 | 축약                   |
| `action/architect/` (`references/` 포함)                                                                                                                   | pstack `architect`                                                                                                                                                   | 이식                   |
| `action/benchmark-checklist/`                                                                                                                              | pstack `benchmark-checklist`                                                                                                                                         | 이식                   |
| `action/blast-radius/`                                                                                                                                     | pstack `blast-radius`                                                                                                                                                | 이식                   |
| `action/correct/`                                                                                                                                          | pstack `correct`                                                                                                                                                     | 이식                   |
| `action/how/`                                                                                                                                              | pstack `how`                                                                                                                                                         | 이식                   |
| `action/interrogate/`                                                                                                                                      | pstack `interrogate`                                                                                                                                                 | 이식                   |
| `action/recall/`                                                                                                                                           | pstack `recall`, `poteto-mode/playbooks/session-pickup.md`                                                                                                           | 이식, 두 파일 병합     |
| `action/reflect/`                                                                                                                                          | pstack `reflect`                                                                                                                                                     | 이식                   |
| `action/reframe/`                                                                                                                                          | pstack `reframe`                                                                                                                                                     | 이식                   |
| `action/sharpen/`                                                                                                                                          | pstack `sharpen`                                                                                                                                                     | 재작성                 |
| `action/teach/`                                                                                                                                            | pstack `teach`                                                                                                                                                       | 이식                   |
| `action/why/`                                                                                                                                              | pstack `why`                                                                                                                                                         | 이식                   |
| `util/arena/`                                                                                                                                              | pstack `arena`                                                                                                                                                       | 재작성                 |
| `util/decision-log/` (`scripts/log.sh`, 템플릿 포함)                                                                                                       | pstack `show-me-your-work`                                                                                                                                           | 이식                   |
| `playbooks/figure-it-out.md`                                                                                                                               | pstack `figure-it-out`                                                                                                                                               | 이식                   |
| `playbooks/` 나머지 9개 (`bug-fix`, `feature`, `hillclimb`, `investigation`, `multi-phase-plan`, `pause-safely`, `perf-issue`, `prototype`, `refactoring`) | pstack `poteto-mode/playbooks/`                                                                                                                                      | 이식                   |
| `action/grill/`                                                                                                                                            | `mattpocock/skills` `grilling`                                                                                                                                       | 이식                   |
| `action/skill/`                                                                                                                                            | `mattpocock/skills` `writing-for-agents`, `backnotprop/pstack` `automate-me`, Claude Code·Cursor `/skillify` 패턴, `agentskills.io`·`openai/skills` `$skill-creator` | 재구성                 |
| `action/ui-audit/SKILL.md`                                                                                                                                 | `Nutlope/hallmark` 감사 절차                                                                                                                                         | 축약                   |
| `action/doc/references/korean-writing.md`                                                                                                                  | [Im Not AI](https://github.com/epoko77-ai/im-not-ai) `humanize-korean`                                                                                               | 신규 문서용으로 재구성 |

### 자체 작성

`action/analyze`, `action/archify/SKILL.md`, `action/doc/SKILL.md`, `action/doc-doctor`, `action/help`, `action/review`, `action/setup`(`agents/` 포함), `action/show-me`, `action/simplify`(`dev-lgnh`의 자체 `simplify`에서 옮김), `action/statechart/SKILL.md`, `mode/`, `references/report-headings.md`, `SKILL.md`의 `Autonomy`, `Execution Mode & Subagents`, `Writing the reply`.

## Gotchas / Caveats

- catalog를 동기화해도 loegg 사본은 바뀌지 않는다. `vendor/` 갱신은 별도 작업으로 한다. 2026-12-03 기준 `action/statechart/vendor/`와 `skills/dev-lgnh/catalog/pstack/statechart/`는 포맷 차이만 있다.
- 지침 이식 표의 출처는 각 파일을 처음 추가한 커밋과 catalog 원본의 문구 겹침으로 판정했다. 정도 열은 추정이다.
- pstack `setup-pstack` 방식의 `~/.agents/loegg/models.md` 참조가 `util/arena`, `util/decision-log`, `action/analyze`, `action/review`, `action/interrogate`, `action/architect`, `action/recall`, `playbooks/feature.md`에 남아 있다. `action/setup/SKILL.md`는 이 파일을 쓰지 않는다고 적고 있다.

## References

- 갱신 절차와 자동 검사: `.agents/skills/update-loegg/SKILL.md`, `bun run .agents/skills/update-loegg/scripts/check.ts`
- 자체 완결성 검사: `grep -rnE --exclude-dir=vendor -e '-lgnh|catalog/' skills/loegg`
- 파일별 최초 추가 커밋: `git log --diff-filter=A --follow --format='%h %ad %s' -- <path>`
