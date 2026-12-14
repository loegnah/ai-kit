# loegg에 반영할 업스트림 변경 {#loegg-upstream-review}

**바로 반영할 것은 12건**이고, 결정이 필요한 것은 4건이다. 나머지는 loegg에 이미 들어 있거나 loegg 범위 밖이다.

- archify 3.3.5는 macOS에서 실행마다 Chrome이 약 1.5GB를 남기던 누수를 고쳤다. vendor를 통째로 바꿔야 한다.[](source:archify-cl)
- im-not-ai는 기존 처방 일부가 새 AI 티를 만든다고 정정했다. `korean-writing.md`의 6곳이 여기에 걸린다.[](source:imnotai-203)
- pstack은 대부분 loegg와 같은 방향으로 줄었다. 낡은 참조 2곳과 원칙 1곳만 고치면 된다.[](source:pstack-75cd8e6)
- hallmark와 mattpocock `writing-for-agents`는 기준 이후 바뀐 내용이 없다.

@answer scope="upstream.json 기준 커밋 이후 변경 · 2026-12-14 .upstream HEAD · diff를 읽은 항목만 판정"
@meta locale=ko
@source archify-cl title="archify CHANGELOG (v3.3.5)" url=https://github.com/tt-a1i/archify/blob/v3.3.5/CHANGELOG.md
@source imnotai-203 title="im-not-ai PR #203: C-13 문장형 헤딩" url=https://github.com/epoko77-ai/im-not-ai/pull/203
@source matt-1fffdf0 title="mattpocock 1fffdf0: grilling, done means every fact looked up" url=https://github.com/mattpocock/skills/commit/1fffdf0
@source sp-discovery title="superpowers 7.1.0 writing-skills discovery.md" url=https://github.com/obra/superpowers/blob/522986d/skills/writing-skills/references/discovery.md
@source pstack-75cd8e6 title="pstack 75cd8e6 (Cursor bf0c7cd, 0.15.42)" url=https://github.com/backnotprop/pstack/commit/75cd8e6
@source pstack-427e37b title="pstack 427e37b (0.15.43): worker.md, 압축" url=https://github.com/backnotprop/pstack/commit/427e37b
@source pstack-396c27e title="pstack 396c27e: principle 압축" url=https://github.com/backnotprop/pstack/commit/396c27e

## 어느 원본이 어느 loegg 파일로 이어지나? {#map}

@architecture id=upstream-map title="원본에서 loegg 파일로"
| role external | 원본 (최신 버전) |
| role database | vendor 복사본 |
| role backend | loegg 지침 파일 |
| archify | archify 3.3.5 | external |
| imnotai | im-not-ai 2.5.4 | external |
| matt | mattpocock 1.3.2 | external |
| sp | superpowers 7.1.0 | external |
| pstack | pstack 0.15.51 | external |
| hallmark | hallmark 2.0.0 | external |
| archvendor | archify vendor | database |
| uivendor | ui-audit vendor | database |
| korean | korean-writing.md | backend |
| grill | grill 액션 | backend |
| skill | skill 액션 | backend |
| teachbr | teach, blast-radius | backend |
| rootskill | SKILL.md 원칙 | backend |
| architect | architect 액션 | backend |
| archify > archvendor | 반영 | emphasis |
| imnotai > korean | 반영 | emphasis |
| matt > grill | 반영 | emphasis |
| sp > grill | 검토 | dashed |
| sp > skill | 반영 | emphasis |
| pstack > teachbr | 반영 | emphasis |
| pstack > rootskill | 반영, 검토 | emphasis |
| pstack > architect | 검토 | dashed |
| hallmark > uivendor | 변경 없음 | dashed |

굵은 선은 바로 반영할 변경이고, 점선은 결정이 필요하거나 바뀐 것이 없는 연결이다.

## 무엇부터 반영하나? {#urgent}

| 대상 | 바꿀 내용 | 근거 |
| --- | --- | --- |
| `action/archify/vendor/` | 3.3.2를 3.3.5로 통째로 바꾼다. Chrome 종료 누수가 고쳐지고, explainer 기본값이 `offer`로 바뀐다. | CHANGELOG #1577, #1625[](source:archify-cl) {bad:상} |
| `korean-writing.md` C-13 | 문장형 헤딩 규칙을 새로 넣는다. 문서당 2회 이상이면 명사구로 줄인다. | AI 60편 9.1%, 사람 109편 0.4%[](source:imnotai-203) {bad:상} |
| `korean-writing.md` A-21 | "X만이 아니라 Y다"로 풀지 않고 구절을 지운다. 지금 처방은 C-8 대구를 새로 만든다. | im-not-ai taxonomy 정정 {bad:상} |

## 함께 고칠 작은 문구는? {#small}

| 대상 | 바꿀 내용 | 근거 |
| --- | --- | --- |
| `korean-writing.md` C-10 | 콜론을 대시로 바꾸지 않는다. 대시는 J-3을 새로 만든다. | im-not-ai 정정 {caution:중} |
| `korean-writing.md` E-2 | `~고 있다`는 한 문단에 3회 넘게 나올 때만 줄인다. | im-not-ai 정정 {caution:중} |
| `korean-writing.md` H-1, H-4 | 앞말을 다시 설명하는 "즉"은 남기고, 다른 접속사부터 뺀다. | im-not-ai 정정 {caution:중} |
| `korean-writing.md` F-5 | "-적" 제거는 굳은 합성어에만 한다. | im-not-ai 정정 |
| `action/grill` | 끝나는 조건에 "모든 사실을 확인했다"를 넣는다. | 1fffdf0[](source:matt-1fffdf0) {caution:중} |
| `action/skill` | `SKILL.md`를 20,000바이트 아래로 둔다. 압축 뒤 재첨부가 그 길이에서 잘린다. | superpowers 7.1.0[](source:sp-discovery) {caution:중} |
| `action/teach` | 2단계의 "skipped categories per its own contract" 문장을 지운다. loegg `why`에는 그 계약이 없다. | 75cd8e6[](source:pstack-75cd8e6) {caution:중} |
| `action/blast-radius` | 4단계의 "Same rules as `why`"를 지운다. | 75cd8e6[](source:pstack-75cd8e6) |
| `SKILL.md` Explain the Number | "실행 간 편차가 효과보다 크면 멈춘다"를 더한다. | 396c27e[](source:pstack-396c27e) |

## 어떤 것을 결정해야 하나? {#decide}

| 후보 | 원본의 변경 | loegg에 미치는 영향 |
| --- | --- | --- |
| `action/architect` 축약 | pstack이 5단계와 `references/` 3개를 3줄로 줄였다. | loegg도 줄이면 `arena` 상시 실행이 빠진다. 방향을 바꾸는 결정이다. |
| Subagent Rules 한 줄 | pstack `worker.md`: 킥오프 기준 위에 검사나 리뷰 라운드를 더하지 않는다.[](source:pstack-427e37b) | 서브에이전트의 과잉 검증을 막는다. |
| `grill`, `direct-mode` 질문 기준 | superpowers 7.1.0: 답이 결과를 바꿀 때만 묻고, 작은 수정은 diff 승인으로 끝낸다. | `grill` 규칙 2와 겹친다. "작은 수정은 diff 승인" 경로는 loegg에 없다. |
| `korean-writing.md` 어휘 | im-not-ai `lexicon.json` 197개 중 은유 5~8개(잠식, 짚다, 기둥, 바퀴 등) | 사전 전체는 7천 줄이라 옮기지 않는다. Avoid 표에 한 묶음만 넣는다. |

이 밖에 작은 보강 후보가 5건 있다: `recall`의 read-only MCP 경고, `pause-safely` 노트의 작성 일시, `multi-phase-plan`의 성능 박스, `grill` 서브에이전트의 fresh context, `docs/GLOSSARY.md`의 굵은 용어 표기. 모두 우선순위가 낮다.

## 반영하지 않는 것은? {#skip}

- hallmark: `skills/` 아래 변경이 없다. `ui-audit` vendor 두 파일이 최신이다.
- mattpocock `writing-for-agents`: 기준 커밋 이후 바뀐 내용이 없다.
- pstack `how`, `why`, `reflect`, `sharpen`, `benchmark-checklist`: 원본이 loegg와 같은 모양으로 줄었다. 이미 반영됐다.
- pstack principle, `unslop`, `arena`, playbook: 압축과 모델 설정만 바뀌었다.
- 새 pstack 스킬(`no-prose`, `ketchup-video`), mattpocock 티켓·PR 스킬, superpowers 하네스 지원: loegg 범위 밖이다.

@callout level=warning title="판정의 한계"
| im-not-ai는 기준 버전이 없어서 2026-11-05 이후 변경만 읽었다. 그 앞에서 이미 고친 규칙이 있을 수 있다. |
| archify는 zip을 통째로 바꾸는 방식이라 원하는 변경만 골라 쓸 수 없다. |
| 판정은 diff를 읽은 항목에만 냈다. 읽지 않은 playbook과 테스트 코드는 판정하지 않았다. |

## 다음에 할 일 {#next}

- [ ] archify vendor를 3.3.5로 바꾸고 `upstream.json`, `action/archify/SKILL.md`, 출처 노트의 버전을 고친다.
- [ ] `korean-writing.md`의 C-13, A-21, C-10, E-2, H-1, H-4, F-5를 고친다.
- [ ] `grill`, `skill`, `teach`, `blast-radius`, Explain the Number 문구를 고친다.
- [ ] 결정 후보 4건의 반영 여부를 정한다.
- [ ] 반영한 원본의 기준 커밋을 `upstream.json`에서 옮긴다.
