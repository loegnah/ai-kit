# loegg 위임을 새 세션 중심으로 전환

- **Goal**: loegg가 일을 맡길 때 `scout`와 `analyst`만 서브에이전트로 부르고 나머지 8개 역할은 새 에이전트 세션에 맡긴다. 새 세션은 `global-setup`으로 세팅한 하네스만 쓰며 여러 모델 계열을 섞는다.
- **Success criteria**:
  - 서브에이전트 정의는 `scout`와 `analyst`만 남고 `agy`에서는 둘 다 `flash`다.
  - 8개 역할의 지침은 `references/roles/`에 역할마다 하나씩 있고 하네스별 사본이 없다.
  - `~/loegnah/ai-kit/loegg/config.json`에 없는 하네스로는 세션을 열지 않는다.
  - `claude`에서 loegg를 호출해도 다른 하네스의 세션이 실제로 열리고 지정한 모델과 effort로 돈다.
- **Out of scope**:
  - 읽기 전용 역할이 파일을 바꿨는지 사후에 검사하는 절차. 역할 파일 맨 위에 읽기 전용이라고 명시하는 것으로 충분하다.
  - loegg 밖의 일반 세션에서 쓸 8개 서브에이전트.
  - Orca 외의 오케스트레이션 도구 가이드. 도구가 생기면 파일을 추가한다.
  - `agy` 서브에이전트에 별칭이 아닌 모델을 지정하는 방법.
- **Phase order & dependencies**: Phase 1(실행 규칙과 설정) -> Phase 2(역할 프롬프트) -> Phase 3(호출부 전환) -> Phase 4(기존 정의 삭제) -> Phase 5(배포 후 확인). 호출부를 모두 옮긴 뒤에 정의를 지운다.

## Phase 1: 세션 실행 규칙과 설정 형식을 정한다

- **Depends on**: None
- **Files**:
  - [x] Edit `skills/loegg/SKILL.md`
  - [x] Edit `skills/loegg/action/global-setup/SKILL.md`
  - [x] Edit `skills/loegg/action/global-setup/agents/claude/{analyst,scout}.md`, `skills/loegg/action/global-setup/agents/antigravity/analyst.md`
  - [x] Create `skills/loegg/references/orchestration/orca.md`
  - [x] Edit `AGENTS.md`
  - [x] Edit `.agents/skills/update-loegg/SKILL.md`
- **Changes**:
  - [x] `SKILL.md`의 `### Orchestration Requests`를 위임 방식 규칙으로 바꾼다. `scout`와 `analyst`는 서브에이전트, 나머지 역할은 새 세션이다. 메인 에이전트가 직접 하던 일은 그대로 직접 한다.
  - [x] 세션 도구를 고르는 순서를 적는다. 세션에 오케스트레이션 스킬이 있으면 그 스킬을 따르고 없거나 불분명하면 사용자에게 묻는다.
  - [x] 하네스 선택 규칙을 적는다. `config.json`에 있는 하네스만 쓰고 파일이 없으면 `/loegg global-setup`을 안내한다.
  - [x] 모델을 섞는 규칙을 적는다. 이번 작업에서 덜 쓴 모델 계열을 먼저 고른다. 리뷰는 구현과 다른 계열에, `arena` 후보는 서로 다른 계열에 맡긴다. 계열이 하나뿐이면 그대로 하고 보고서에 알린다. 하네스 이름이 아니라 모델 계열로 구분한다.
  - [x] `config.json`의 `slots`를 `roles`로 바꾼다. 하네스마다 역할별 `model`과 `effort`를 적고 effort가 필요 없으면 생략한다. 아래 기본값 표를 `global-setup`에 넣는다.
  - [x] `claude`의 `analyst`와 `scout` 템플릿을 아래 서브에이전트 표에 맞춘다.
  - [x] `orca.md`에는 loegg에 필요한 것만 적는다. 사용법은 세션의 `orchestration` 스킬을 따르고 여기에는 역할 파일 전달, `--agent`, `--model`, `--effort` 대응과 결과 확인을 둔다. `--effort`는 `--model`과 함께 써야 하고 둘 다 `--terminal`과 함께 쓸 수 없다.
  - [x] `AGENTS.md`와 `update-loegg`의 자체 완결 규칙에 예외를 추가한다. 세션을 여는 오케스트레이션 스킬만 있으면 쓰고 없으면 사용자에게 묻는 조건으로 참조할 수 있다.
- **Verification gate** (must pass before advancing):
  - [x] Static & unit check: `bun run .agents/skills/update-loegg/scripts/check.ts && bun run check`
  - [x] Real-surface check: `orca orchestration worker-start`로 `claude`, `antigravity`, `omp` 세션을 하나씩 열어 짧은 답을 받는다. 세션에 표시된 모델과 effort가 지정한 값과 같은지 본다.
- **You see**: 세 하네스의 세션이 각각 지정한 모델로 열리고 답이 돌아온다.
- **Notes**: 세션 실행 확인을 규칙 작성보다 먼저 했다. Orca는 `agy` 모델 이름의 effort보다 `--effort`를 우선하고 `gemini-4-neon`의 `xhigh`는 거부한다. 그래서 Neon `xhigh`는 `gemini-4-neon-xhigh`로 적고 effort를 생략한다. 설정 파일은 세 하네스 모두 넣어 미리 만들었다.

새 세션 역할의 기본값(2026-12-23 사용자 확정):

| 역할                | `claude`            | `antigravity`            | `omp`         |
| :------------------ | :------------------ | :----------------------- | :------------ |
| `architect`         | `opus` / `high`     | Gemini Neon / `xhigh`    | `@architect`  |
| `debugger`          | `opus` / `high`     | Gemini Neon / `high`     | `@debugger`   |
| `reviewer`          | `opus` / `medium`   | Gemini Neon / `high`     | `@reviewer`   |
| `security-reviewer` | `opus` / `high`     | Gemini Neon / `xhigh`    | `@auditor`    |
| `builder`           | `sonnet` / `medium` | Gemini Helium / `high`   | `@builder`    |
| `refactorer`        | `sonnet` / `medium` | Gemini Helium / `high`   | `@refactorer` |
| `supervisor`        | `sonnet` / `medium` | Gemini Helium / `high`   | `@reviewer`   |
| `implementer`       | `sonnet` / `low`    | Gemini Helium / `medium` | `@worker`     |

서브에이전트 기본값(2026-12-23 사용자 확정):

| 역할      | `claude`            | `antigravity` | `omp`      |
| :-------- | :------------------ | :------------ | :--------- |
| `analyst` | `sonnet` / `medium` | `flash`       | `@analyst` |
| `scout`   | `sonnet` / `low`    | `flash`       | `@finder`  |

## Phase 2: 8개 역할을 프롬프트 파일로 옮긴다

- **Depends on**: Phase 1
- **Files**:
  - [x] Create `skills/loegg/references/roles/{architect,builder,debugger,refactorer,implementer,reviewer,security-reviewer,supervisor}.md`
  - [x] Edit `skills/loegg/worker.md`
- **Changes**:
  - [x] `agents/claude/*.md`의 본문을 기준으로 역할 파일을 만들고 `agents/omp`, `agents/antigravity`에만 있는 지침을 합친다. frontmatter는 옮기지 않는다.
  - [x] `reviewer`, `security-reviewer`, `supervisor`는 첫 줄에 읽기 전용이라고 명시한다. 파일을 수정하거나 스테이징하지 말고 상태를 바꾸는 명령도 실행하지 말라고 적는다.
  - [x] `worker.md`가 서브에이전트와 새 세션에 모두 적용되도록 첫 문장을 고친다.
  - [x] 브리프 첫머리를 `worker.md`, 역할 파일, 목표와 완료 기준 순서로 정한다.
- **Verification gate** (must pass before advancing):
  - [x] Static & unit check: `bun run .agents/skills/update-loegg/scripts/check.ts && bun run check`
  - [x] Real-surface check: 새 세션에 `roles/reviewer.md`로 작은 diff 리뷰를 맡겨 `file:line` 근거가 붙은 결과를 받는다.
- **You see**: 새 세션이 역할 파일을 읽고 리뷰 결과를 돌려준다.
- **Notes**: `agy`의 Gemini Helium 세션이 `roles/reviewer.md`를 읽고 커밋 `5e5aec9`를 리뷰해 `file:line` 근거가 붙은 지적 2건을 보냈다.

## Phase 3: 호출부를 새 규칙으로 바꾼다

- **Depends on**: Phase 2
- **Files**:
  - [x] Edit `skills/loegg/util/arena/SKILL.md`, `skills/loegg/util/decision-log/SKILL.md`
  - [x] Edit `skills/loegg/action/{analyze,architect,interrogate,recall,review,simplify,how,doc-doctor,ui-audit}/SKILL.md`
  - [x] Edit `skills/loegg/playbooks/{feature,refactoring}.md`
- **Changes**:
  - [x] `arena`, `interrogate`, `architect`, `decision-log`은 역할과 서로 다른 모델 계열로 새 세션을 연다.
  - [x] `review`에서 리뷰어를 나누는 경우는 새 세션을 쓴다. 메인 에이전트가 직접 하는 기본 리뷰는 그대로 둔다.
  - [x] `analyze`는 같은 질문을 서로 다른 모델 계열의 `debugger` 세션 2개 이상에 맡긴다.
  - [x] `simplify`는 `refactorer` 세션을, `feature`와 `refactoring`의 병렬 작업은 `implementer`나 `builder` 세션을 쓴다. 동시에 파일을 쓰는 세션은 worktree를 나눈다.
  - [x] `how`, `recall`, `doc-doctor`의 탐색과 요약은 `analyst`나 `scout` 서브에이전트로 둔다.
  - [x] 모델 지정을 생략하라는 문구와 하네스 하나에 묶인 다양성 안내를 지운다.
- **Verification gate** (must pass before advancing):
  - [x] Static & unit check: `bun run .agents/skills/update-loegg/scripts/check.ts && bun run check`
  - [x] Real-surface check: `rg -n 'runners|parallel workers' skills/loegg --glob '!**/vendor/**'`의 남은 결과가 모두 새 규칙과 맞는다.
- **You see**: 8개 역할을 서브에이전트로 부르라는 문구가 남지 않는다.
- **Notes**: `review`의 설계와 문서 관점은 `analyst` 대신 `reviewer` 세션에 맡긴다. `how`와 `doc-doctor`는 이미 `analyst`를 쓰고 있어 고치지 않았다. `bug-fix`와 `pause-safely`에도 예전 문구가 있어 함께 고쳤다.

## Phase 4: 쓰지 않는 서브에이전트 정의를 지운다

- **Depends on**: Phase 3
- **Files**:
  - [x] Delete `skills/loegg/action/global-setup/agents/{claude,antigravity}/{architect,builder,debugger,refactorer,implementer,reviewer,security-reviewer,supervisor}.md`
  - [x] Delete `skills/loegg/action/global-setup/agents/omp/{architect,builder,debugger,refactorer,implementer,supervisor}.md`
  - [x] Edit `skills/loegg/action/global-setup/SKILL.md`
  - [x] Edit `skills/loegg/SKILL.md`, `skills/loegg/action/help/SKILL.md`, `skills/loegg/action/help/references/recipes.md`
  - [x] Edit `.agents/skills/update-loegg/SKILL.md`, `.agents/skills/update-loegg/references/porting.md`, `docs/note/loegg-upstream.md`
- **Changes**:
  - [x] `global-setup`은 하네스마다 `scout`와 `analyst` 설치, 역할별 모델 설정, `config.json` 저장만 맡는다.
  - [x] `global-setup`이 홈 폴더에 이미 설치된 8개 정의를 찾아 사용자 확인을 받고 지운다. `scripts/deploy.ts`는 파일을 복사만 하므로 저장소에서 지워도 홈 폴더에는 남는다.
  - [x] 도움말과 출처 문서를 새 구조에 맞춘다.
- **Verification gate** (must pass before advancing):
  - [x] Static & unit check: `bun run .agents/skills/update-loegg/scripts/check.ts && bun run check`
  - [x] Real-surface check: `ls skills/loegg/action/global-setup/agents/*`에 `claude`와 `antigravity`는 `scout.md`, `analyst.md`만, `omp`는 `analyst.md`만 나온다.
- **You see**: 서브에이전트 템플릿이 5개만 남는다. OMP의 `scout`는 내장 에이전트라 파일이 없다.
- **Notes**: OMP의 `analyst` 템플릿에 읽기 전용 문구가 없어 추가했다.

## Phase 5: 배포하고 실제 작업으로 확인한다

- **Depends on**: Phase 4
- **Files**:
  - [x] Create `~/loegnah/ai-kit/loegg/config.json` (세 하네스와 기본값으로 미리 저장)
- **Changes**:
  - [x] 사용자 승인을 받아 `bun run deploy`를 실행하고 예전 정의 22개를 지운다.
- **Verification gate** (must pass before advancing):
  - [x] Static & unit check: `ls ~/.claude/agents ~/.gemini/config/agents ~/.omp/agent/agents`에 loegg가 설치했던 8개 정의가 없다.
  - [ ] Real-surface check: `claude`에서 `/loegg`로 다각도 리뷰를 요청해 설정에 있는 다른 하네스의 세션이 열리는지 본다. 이어서 설정에서 하네스 하나를 빼고 다시 요청해 그 하네스가 열리지 않는지 본다.
- **You see**: 리뷰 보고서에 서로 다른 모델 계열의 결과가 함께 나온다.
- **Notes**: `agy`를 뺀 설정을 준 모의 실행에서는 세션 후보가 `omp`로만 잡혔다. 배포 후 실제 확인은 남아 있다.

## Appendix A. Prototype evidence

- `agy` 1.6.2에서 `flash`로 정의된 `scout`를 실행하자 세션 기록에 `gemini-4-hydrogen-tiered-high`가 남았다(2026-12-22).
- `orca` 1.4.318의 `worker-start --help`에 따르면 `--model`은 Claude와 Antigravity 모델 ID를 받고 OMP는 `@worker` 같은 역할 이름도 받는다. Phase 1에서 세 하네스의 세션을 열어 확인했다. OMP는 `provider/model:level`과 `@worker` 형식이 모두 실행됐다.
- `agy` 모델 이름의 effort와 `--effort`가 다르면 `--effort`가 적용된다. `gemini-helium-low`에 `--effort high`를 주자 `agy --model gemini-helium --effort high`로 실행됐다.

## Appendix B. Alternatives rejected

- **모든 위임을 새 세션으로 처리**: 짧은 검색에도 세션 시작, 대기, 정리가 따라붙어 `scout`와 `analyst`는 서브에이전트로 남겼다.
- **8개 역할을 서브에이전트로 유지**: 모델 선택이 현재 하네스에 묶이고 같은 지침을 하네스마다 따로 관리해야 한다.
- **Orca 사용법을 loegg에 복사**: 전역 `orchestration` 스킬이 이미 있고 Orca가 바뀔 때마다 사본이 낡는다.
- **설정을 `~/.agents/loegg/`에 유지**: ai-kit의 기기별 데이터 위치인 `~/loegnah/ai-kit/`로 통일했다(`5e5aec9`).

## Appendix C. Risks

- **오케스트레이션 도구가 없는 기기 (Phase 1)**: 8개 역할을 맡길 곳이 없어 매번 사용자에게 묻게 된다. 이 질문이 잦으면 CLI를 직접 실행하는 가이드를 추가한다.
- **OMP의 모델 계열 (Phase 1)**: `@reviewer` 같은 역할은 `~/.omp/agent/config.yml`을 읽어야 실제 모델을 안다. 확인하지 않으면 `claude`와 `omp`가 모두 Claude 모델로 돌 수 있다.
- **전환 중 배포 (Phase 3, 4)**: Phase 4 전에 배포하면 새 규칙과 예전 정의가 섞인다. 배포는 Phase 5에서 한 번만 한다.
