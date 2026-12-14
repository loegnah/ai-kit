# loegg 업스트림 변경 검토 (2026-12-14)

## Context / Situation

`.upstream/`의 원본 6개를 `.agents/skills/update-loegg/upstream.json`의 기준 커밋과 비교했다. 원본 HEAD는 pstack `a1940ee`(0.15.51), mattpocock `dc4eb4d`(1.3.2), superpowers `522986d`(7.1.0), hallmark `04977e1`(2.0.0), archify `3383334`(3.3.5), im-not-ai `06e8c3d`(2.5.4)다. 기준 ai-kit 커밋은 `f654b00`이다.

결과 페이지: [loegg-upstream-review.html](./diagrams/loegg-upstream-review/loegg-upstream-review.html)

2026-12-14에 결정 후보까지 정해 모두 반영했다. `architect`는 `arena`를 큰 설계에만 쓰는 절충안, Subagent Rules의 기준 규칙은 반영, 질문 기준은 `grill` 규칙 2의 한 줄만 반영, 어휘는 6묶음만 골라 넣었다. 기준 커밋은 `upstream.json`과 `loegg-upstream.md`에서 그날의 원본 HEAD로 옮겼다.

## Key Tip

- 바로 반영할 변경은 12건이다. archify vendor 3.3.5 교체, `korean-writing.md` 규칙 7곳, `grill`·`skill`·`teach`·`blast-radius` 문구, Explain the Number 원칙이 여기에 든다.
- 결정이 필요한 후보는 4건이다. `architect` 축약, Subagent Rules의 게이트 금지, 질문 기준, 어휘 목록이다.
- hallmark와 mattpocock `writing-for-agents`는 기준 이후 바뀐 내용이 없다.

## Gotchas / Caveats

- im-not-ai는 기준 버전이 없어서 2026-11-05 이후 변경만 읽었다.
- archify vendor는 zip을 통째로 바꾸는 방식이라 원하는 변경만 골라 쓸 수 없다.
- 반영한 뒤에는 `upstream.json`의 기준 커밋과 `loegg-upstream.md`의 기준 표를 같이 옮긴다.

## References

- 페이지 원본: `docs/note/diagrams/loegg-upstream-review/candidate.archify.md`
- 변경 보기: `bun run upstream status`, `bun run upstream diff <이름> <경로>`
