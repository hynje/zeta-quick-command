# 프로젝트 현황 — Zeta 빠른 명령어

_마지막 갱신: 2026-12-07 (v0.3.1 릴리스, 설명서 초안 작성)_

## 목표
AI 채팅 사이트 zeta(zeta-ai.io)에서 동작하는 크롬 확장 프로그램.
`/명령어`와 서식 버튼으로 빠르게 입력하고, 보내기 전에 **zeta 화면과 똑같은 모양**으로 미리 본다.

## 현재 버전: v0.3.1 — GitHub 릴리스(zip 첨부)로 배포, 빌드 없이 설치 가능
- **미리보기**: micromark + GFM (zeta 와 같은 라이브러리). InfoBox 카드(보드 아이콘, `라벨: 값`, `[이름]` 구역), `{{user}}` 강조(태그 속성 안은 제외), 보라 말풍선. 문단 안 엔터 = 줄바꿈. `"대사"`·OOC 꾸밈 없음.
- **(v0.3.0) 이모지 페이지**: 버튼 줄 맨 오른쪽 SVG 아이콘(웃는 얼굴 → 이모지, 밑줄 친 A → 서식)으로 서식↔이모지 전환(`Toolbar.page`, 탭 안 메모리). 이모지는 `zqcSettings.emojis`(없으면 `DEFAULT_EMOJIS` 11개), 설정 페이지에서 편집. `src/shared/emoji.ts`(`insertAtSelection`·`parseEmojis`·`sanitizeEmojis`, Intl.Segmenter → tsconfig lib 에 `ES2022.Intl`). `onPick` 은 `{type:"format"|"emoji"}`.
- **서식 버튼 줄**: 입력창 위, 채팅 iframe(`frame.pingpong.ai`)에서만 표시. (v0.3.0) B·I·S·H·─·❝·BI·확대 + `⋯`(목록·칸·```). InfoBox·`{{user}}` 버튼은 사용자 요청으로 제거(미리보기 렌더링은 유지). 선택 감싸기(앞뒤 공백 제외), 줄 중간 펜스는 줄바꿈 보탬, H 순환, 인용·목록 토글. `@` 서술자 선택 중·`/` 팝업 중 숨김. 입력창 크기 변화(ResizeObserver) 따라 재배치. 설정 `zqcSettings.toolbar`로 끄기.
- **`/` 팝업**: 기본 명령어 7개(act·say·think·ooc·time·scene·cont — v0.3.0 에서 both 제거). 방향키 선택 자동 스크롤, 마우스는 실제로 움직일 때만 선택 변경.
- **커서 (v0.3.0)**: `/명령어` 를 내용 없이 적용하면 `{cursor}` 대신 첫 `{input}` 자리로 (`expand`). 내용이 있으면 `{cursor}`(보통 끝).
- **되돌리기**: textarea 는 `execCommand("insertText")` 로 바뀐 부분만 넣어 Ctrl/Cmd+Z 가능.
- **manifest**: content script matches 에 `https://frame.pingpong.ai/*` + `all_frames`. host_permissions 는 zeta 도메인만.

## 실사용 확인 (사용자, 2026-12-03)
- 실제 zeta 채팅방(iframe 안)에서 `/` 팝업·버튼 줄·서식 적용 정상. 발견된 문제(버튼 폭, 스크롤, 마우스/방향키, InfoBox 후 위치)는 모두 수정·재확인됨.

## 기술 구조
- Manifest V3, TypeScript + esbuild(`scripts/build.mjs`, 배포는 minify) → `dist/`, vitest(happy-dom) 테스트 85개
- 저장: `chrome.storage.sync` — `zqcCommands`(명령어), `zqcSettings`(`{ toolbar, emojis? }`)
- 주요 파일
  - `src/shared/render.ts` 미리보기 (micromark + 후처리: softBreaks, InfoBox, `{{user}}`)
  - `src/shared/format.ts` 서식 버튼 순수 로직 `applyFormat`, `FORMAT_BUTTONS`
  - `src/shared/commands.ts` 기본 명령어·`expand`·`sanitize`, `src/shared/storage.ts`
  - `src/content/token.ts` `/명령어` 파싱, `isMentionAtCaret`
  - `src/content/editor.ts` 입력창 읽기·쓰기, `isChatHost`
  - `src/content/palette.ts` 팝업 UI, `src/content/toolbar.ts` 버튼 줄 UI(`toolbarBox`: left 12px, 오른쪽 162px 비움), `src/content/index.ts` 이벤트 연결
  - `src/options/index.ts` + `public/options.html` 설정 페이지
- 설계·계획 문서: `docs/superpowers/specs/2026-12-03-zeta-preview-design.md`, `docs/superpowers/plans/2026-12-03-zeta-preview.md`
- zeta 서식 규칙 정리: `memory/zeta-syntax.md`, README "zeta 서식 문법"

## zeta 사이트에 대해 알아낸 것
- 채팅 목록·입력창은 교차 출처 iframe `https://frame.pingpong.ai/v1/index.html` 안 (직접 열면 403, 앱 내 브라우저로 내부 DOM 조회 불가 → 실제 확인은 사용자가 크롬에서)
- 메시지 변환: micromark + GFM(`~한 개~` 취소선 허용)
- `@` 입력 시 zeta 가 입력창 위에 서술자 선택 줄(내레이터·유저·캐릭터 칩)을 자체로 띄움. 입력창 위 오른쪽엔 zeta 아이콘 4개
- CommonMark 규칙상 `**{{user}}**는` 처럼 닫는 `**` 앞이 기호·뒤가 글자면 볼드 안 됨 (zeta 도 동일할 것)

## 결정 사항
- 배포: `npm run zip` → `release/*.zip` 을 GitHub 릴리스(태그 `v<버전>`)에 첨부. `dist/` 는 git 에 올리지 않음(2026-12-07 사용자 결정)
- 설명서: Claude Docs 문서 https://claude.ai/artifact/KqA57KfepvTPm7F2Cw1VzK (사진 5장 넣음, 사진 4(InfoBox 미리보기)는 버튼 제거로 뺌)
- 프로젝트 위치: `~/Documents/zeta-quick-command`, GitHub `hynje/zeta-quick-command`
- **push**: 2026-12-03 부터 `gh`(brew 설치) 로그인 완료(계정 hynje, git 자격 증명도 gh) → Claude 가 셸에서 `git push` 가능. 사용자는 GitHub Desktop 도 씀
- 버전은 `package.json` 하나로 관리, zeta 로고·상표 사용 안 함
- 사용자 확인 방법: `npm run build` → `chrome://extensions` 에서 ↻ → zeta 탭 새로고침
- `CLAUDE.md` 는 git 에 올림. 개인용 `CLAUDE.local.md`·`.claude/settings.local.json` 은 `.gitignore` 에 등록(2026-12-04)
- 기존 사용자의 저장된 명령어 목록엔 `/both` 가 남을 수 있음 → 설정에서 **기본값으로** → **저장** 안내(README 에도 있음)

## 다음 할 일 (후보)
0. **버튼 줄 고정 버튼이 실제 zeta 에서 6개만 보이던 문제** — 2026-12-07 수정·사용자 실제 zeta 확인 완료·커밋(main, push 안 함). 사용자 캡처 기준 채팅 폭 485px, zeta 아이콘 줄이 오른쪽 끝에서 156px → `RIGHT_RESERVED` 170→162, 버튼 간격 2px·최소 폭 26px, `fit` 계산을 실제 여백에 맞춤. 로컬 측정: 470px 이상이면 8개, 485px 에서 버튼 줄 끝과 아이콘 사이 23px. 
0-1. ~~서식 버튼 선택 영역 처리~~ — 2026-12-07 수정 완료(테스트 96개, check 통과, 사용자 실제 zeta 확인 완료, 커밋(main, push 안 함)). 규칙: 선택 글은 지우지 않음(구분선·확대는 선택 뒤에 넣고 선택 유지), 제목·인용·목록은 선택에 걸친 줄마다(여러 줄이면 빈 줄 건너뜀, 선택 끝이 다음 줄 맨 앞이면 그 줄 제외), 제목은 첫 줄의 다음 단계로 모든 줄 통일(사용자 결정), 인용·목록은 모두 붙어 있으면 해제.
1. 입력창이 textarea 인지 확정(지금 동작으로 보아 textarea 로 추정). contenteditable 이면 선택 감싸기 미지원
2. `@캐릭터`/`@` 가 내 메시지에서 어떻게 보이는지 확인 후 미리보기 반영
3. ROADMAP 1단계 남은 것: Enter 가로채기 순서, SPA 이동·모바일 폭 팝업 위치
4. ROADMAP 2단계 이후 (전체 미리보기 토글, `Ctrl+/` 팔레트, 별칭 등)

## 열린 질문
- 없음
