# loegg 외부 출처 목록

## Context / Situation

`skills/loegg/`는 다른 스킬을 읽거나 실행하지 않는다(`AGENTS.md`의 LOEGG SELF-CONTAINMENT). 외부 기능은 loegg 파일로 옮겨 쓴다. 스크립트·데이터는 액션 옆 `vendor/`에 복사하고 출처·버전을 그 액션의 `SKILL.md`에 적는다. 지침만 옮긴 파일에는 출처 기록이 없어서 이 노트가 전체 목록을 맡는다. 2026-12-14에 확인했고, 2026-12-26에 `action/propose`와 그 원본 3개를 추가했다.

외부 원본은 저장소에 두지 않는다. `bun run .agents/skills/update-loegg/scripts/upstream.ts fetch`가 저장소 루트의 `.upstream/<이름>/`(gitignore)에 원본을 git clone으로 받는다. `.upstream/`은 git에 남지 않으므로, 원본별로 "loegg가 마지막으로 반영한 버전"을 `.agents/skills/update-loegg/upstream.json`에 기록한다. 이 값이 있으면 어느 PC에서 받아도 `upstream.ts status`와 `upstream.ts log|diff`로 그 뒤에 원본이 바뀐 부분을 볼 수 있다.

기준 버전을 `skills-lock.json`이나 이 노트에 두지 않고 별도 JSON에 둔 이유:

- `skills-lock.json`은 `skills` CLI가 쓰는 형식이라 CLI가 추가 키를 보존한다는 보장이 없다. loegg의 원본은 `npx skills`로 받지 않으므로 loegg 항목(`archify`)을 그 파일에서 뺐다. 2026-12-14에 `dev-lgnh`의 외부 catalog를 지우면서 `skills-lock.json`도 지웠다.
- 이 노트는 사람이 읽는 한글 문서라 스크립트가 값을 읽기 어렵다. 노트에는 같은 값을 요약해서 적고, `check.ts`가 기준 커밋이 노트에 있는지 검사한다.

## Key Tip

외부에서 새로 가져오거나 `vendor/`를 갱신하면 이 표도 같이 고친다.

### vendor 복사본

| loegg 경로                  | 출처                                                               | 버전                                   | 변경                                                  |
| :-------------------------- | :----------------------------------------------------------------- | :------------------------------------- | :---------------------------------------------------- |
| `action/archify/vendor/`    | `tt-a1i/archify`의 `archify.zip` (`archify.si`가 같은 압축을 배포) | 3.3.5 @ `9045d28`                      | 원본 그대로                                           |
| `action/statechart/vendor/` | `backnotprop/pstack` `statechart`                                  | 0.15.50 @ `a42c53d` (Cursor `eb55343`) | `scripts/test/`, Codex `agents/` 제외, `LICENSE` 추가 |
| `action/ui-audit/vendor/`   | `Nutlope/hallmark` `scripts/sloplint.mjs`, `photos.json`           | 2.0.0 @ `ffed480`                      | 원본 그대로                                           |

세 복사본은 2026-12-14에 `.upstream/`의 원본과 직접 비교했다(archify는 `archify.zip`을 풀어 `diff -r`, statechart는 `diff -r`, hallmark는 `cmp`). archify는 같은 날 3.3.2에서 3.3.5로 바꿨다. statechart와 ui-audit은 기록한 커밋 이후 해당 파일이 바뀌지 않았다. 결과는 `upstream.json`의 `vendors`에 있다.

### 지침 이식

지침 파일 자체에는 출처 버전이 없다. 2026-12-14에 원본마다 이전 기준 이후의 변경을 읽고 필요한 부분을 옮긴 뒤, 기준을 그날 받은 원본 HEAD로 옮겼다. 이전 기준과 그 근거(옛 `dev-lgnh` catalog 스냅샷 대조, 이식 시점별 예외)는 이 노트와 `upstream.json`의 git 기록에 있다.

| 원본                 | 기준 버전 | 기준 커밋 | 근거                                                                                                                                                                                     |
| :------------------- | :-------- | :-------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pstack               | 0.15.51   | `a1940ee` | 이식 원본의 변경을 모두 읽었다. `teach`, `blast-radius`, Explain the Number, `poteto-mode/worker.md`의 기준 규칙, `architect`의 `arena` 조건을 옮겼다. 나머지는 이미 같거나 범위 밖이다. |
| mattpocock           | 1.3.2     | `dc4eb4d` | `grilling`의 종료 조건(모든 사실 조회)만 옮겼다. `writing-for-agents`는 바뀐 것이 없다.                                                                                                  |
| superpowers          | 7.1.0     | `522986d` | `writing-skills`의 `SKILL.md` 20,000바이트 상한을 `action/skill`에 옮겼다. `brainstorming`의 질문 기준은 `grill` 규칙 2에 한 줄로 반영했다.                                              |
| hallmark             | 2.0.0     | `04977e1` | `skills/` 아래 변경이 없다.                                                                                                                                                              |
| archify              | 3.3.5     | `9045d28` | 태그 `v3.3.5`. `vendor/`를 이 버전의 `archify.zip`으로 바꿨다.                                                                                                                           |
| im-not-ai            | 2.5.4     | `06e8c3d` | C-13을 새로 넣고 A-21·C-10·E-2·F-5·H-1·H-4 처방을 고쳤다. `lexicon.json`에서 어휘 6묶음을 골랐다. 2026-11-05 이전 변경은 읽지 않았다.                                                    |
| shadcn-improve       | 1.0.0     | `cac56e1` | 2026-12-26에 `action/propose`로 옮겼다. `improve`의 `SKILL.md`와 `audit-playbook.md` 일부만 읽었다.                                                                                      |
| compound-engineering | 3.42.0    | `87177b0` | 2026-12-26에 `action/propose`로 옮겼다. `ce-ideate`의 `SKILL.md`와 참조 문서 2개 일부만 읽었다.                                                                                          |
| bug-hunter           | 3.2.1     | `b412f98` | 2026-12-26에 `action/propose`로 옮겼다. `skeptic`과 `hunter`·`referee` 일부만 읽었다.                                                                                                    |

| loegg 경로                                                                                                                                                 | 출처                                                                                                                                                                                                                 | 정도                   |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------- |
| `SKILL.md`의 `Non-negotiables`, `Principles`, `Playbooks` 뼈대, `references/principles.md`                                                                 | pstack `poteto-mode`, `principle-*`                                                                                                                                                                                  | 재구성                 |
| `SKILL.md`의 `Comments`                                                                                                                                    | pstack `no-comments`                                                                                                                                                                                                 | 축약                   |
| `worker.md`                                                                                                                                                | pstack `poteto-mode/worker.md`                                                                                                                                                                                       | 축약                   |
| `action/architect/` (`references/` 포함)                                                                                                                   | pstack `architect`                                                                                                                                                                                                   | 이식                   |
| `action/benchmark-checklist/`                                                                                                                              | pstack `benchmark-checklist`                                                                                                                                                                                         | 이식                   |
| `action/blast-radius/`                                                                                                                                     | pstack `blast-radius`                                                                                                                                                                                                | 이식                   |
| `action/correct/`                                                                                                                                          | pstack `correct`                                                                                                                                                                                                     | 이식                   |
| `action/how/`                                                                                                                                              | pstack `how`                                                                                                                                                                                                         | 이식                   |
| `action/interrogate/`                                                                                                                                      | pstack `interrogate`                                                                                                                                                                                                 | 이식                   |
| `action/recall/`                                                                                                                                           | pstack `recall`, `poteto-mode/playbooks/session-pickup.md`                                                                                                                                                           | 이식, 두 파일 병합     |
| `action/reflect/`                                                                                                                                          | pstack `reflect`                                                                                                                                                                                                     | 이식                   |
| `action/reframe/`                                                                                                                                          | pstack `reframe`                                                                                                                                                                                                     | 이식                   |
| `action/sharpen/`                                                                                                                                          | pstack `sharpen`                                                                                                                                                                                                     | 재작성                 |
| `action/teach/`                                                                                                                                            | pstack `teach`                                                                                                                                                                                                       | 이식                   |
| `action/why/`                                                                                                                                              | pstack `why`                                                                                                                                                                                                         | 이식                   |
| `util/arena/`                                                                                                                                              | pstack `arena`                                                                                                                                                                                                       | 재작성                 |
| `util/decision-log/` (`scripts/log.sh`, 템플릿 포함)                                                                                                       | pstack `show-me-your-work`                                                                                                                                                                                           | 이식                   |
| `playbooks/figure-it-out.md`                                                                                                                               | pstack `figure-it-out`                                                                                                                                                                                               | 이식                   |
| `playbooks/` 나머지 9개 (`bug-fix`, `feature`, `hillclimb`, `investigation`, `multi-phase-plan`, `pause-safely`, `perf-issue`, `prototype`, `refactoring`) | pstack `poteto-mode/playbooks/`                                                                                                                                                                                      | 이식                   |
| `action/grill/`                                                                                                                                            | `mattpocock/skills` `grilling`                                                                                                                                                                                       | 이식                   |
| `action/skill/`                                                                                                                                            | `mattpocock/skills` `writing-for-agents`, `backnotprop/pstack` `automate-me`, Claude Code·Cursor `/skillify` 패턴, `agentskills.io`·`openai/skills` `$skill-creator`, `obra/superpowers` `writing-skills`(크기 상한) | 재구성                 |
| `action/propose/`                                                                                                                                          | `shadcn/improve` `improve`, `EveryInc/compound-engineering-plugin` `ce-ideate`, `codexstar69/bug-hunter` `hunter`·`skeptic`                                                                                          | 재구성                 |
| `action/ui-audit/SKILL.md`                                                                                                                                 | `Nutlope/hallmark` 감사 절차                                                                                                                                                                                         | 축약                   |
| `action/doc/references/korean-writing.md` (어휘 표 포함)                                                                                                   | [Im Not AI](https://github.com/epoko77-ai/im-not-ai) `humanize-korean`, `lexicon.json`                                                                                                                               | 신규 문서용으로 재구성 |

### 자체 작성

`action/analyze`, `action/archify/SKILL.md`, `action/doc/SKILL.md`, `action/doc-doctor`, `action/help`, `action/memo`, `action/repo-setup`, `action/review`, `action/global-setup`(`agents/` 포함), `action/show-me`, `action/simplify`(`dev-lgnh`의 자체 `simplify`에서 옮김), `action/statechart/SKILL.md`, `mode/`, `references/report-headings.md`, `references/roles/`, `references/orchestration/`, `SKILL.md`의 `Autonomy`, `Execution Mode & Subagents`, `Writing the reply`.

## Gotchas / Caveats

- `.upstream/`을 갱신해도 loegg 사본은 바뀌지 않는다. `vendor/` 갱신은 별도 작업으로 한다.
- `dev-lgnh`의 외부 catalog(`pstack`, `mattpocock`, `superpowers`, `hallmark`)는 2026-12-14에 지웠다. 원본 비교와 이식은 `.upstream/`에서만 한다.
- 지침 이식 표의 출처는 각 파일을 처음 추가한 커밋과 원본의 문구 겹침으로 판정했다. 정도 열은 추정이다.
- 기준 커밋은 파일 내용 일치로 찾은 것이다. 이식한 loegg 파일이 원본을 재작성했으면 어느 시점 원본을 읽었는지는 그 파일의 커밋 날짜와 catalog 스냅샷 날짜를 맞춰 정했다.
- `agentskills.io`, `openai/skills`, Claude Code·Cursor의 `/skillify` 패턴(`action/skill`의 보조 출처)은 저장소로 받지 않아 기준 버전이 없다.

## References

- 갱신 절차와 자동 검사: `.agents/skills/update-loegg/SKILL.md`, `bun run .agents/skills/update-loegg/scripts/check.ts`
- 자체 완결성 검사: `grep -rnE --exclude-dir=vendor -e '-lgnh|catalog/' skills/loegg`
- 파일별 최초 추가 커밋: `git log --diff-filter=A --follow --format='%h %ad %s' -- <path>`
- 원본 받기·상태·변경 보기: `bun run .agents/skills/update-loegg/scripts/upstream.ts <fetch|status|log|diff>`
- 기준 버전 원본 기록: `.agents/skills/update-loegg/upstream.json`
