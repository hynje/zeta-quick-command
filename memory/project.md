# 프로젝트 현황 — 빠른 명령어 for zeta (구 Zeta 빠른 명령어)

_마지막 갱신: 2026-12-25 (다국어·기본/내 명령어 분리 구현·실제 zeta 확인·커밋, v1.2.0 출시 준비)_

## 목표
AI 채팅 사이트 zeta(zeta-ai.io)에서 동작하는 크롬 확장 프로그램.
`/명령어`와 서식 버튼으로 빠르게 입력하고, 보내기 전에 **zeta 화면과 똑같은 모양**으로 미리 본다.

## 현재 버전: v1.1.0 (GitHub 릴리스 2026-12-21 https://github.com/hynje/zeta-quick-command/releases/tag/v1.1.0, 스토어 제출 2026-12-21, 검토 대기) — v1.0.0 **크롬 웹 스토어 게시**(https://chromewebstore.google.com/detail/jllplkpfmbfmhjljdkcglfddbmagpdhl, 2026-12-11) + GitHub 릴리스(zip)
- **(v1.0.0)** 아이콘(보라 키캡 `/Z`), 이름 `빠른 명령어 for zeta`(비공식 표시), `host_permissions` 제거. 사용자 실제 확인 후 릴리스(https://github.com/hynje/zeta-quick-command/releases/tag/v1.0.0).
- **(v0.3.2) `/명령어` 두 단계**: Tab/Enter·클릭 = `/think ` 까지 채우고 팝업 유지(내용 미리보기) → 다시 Tab/Enter = 변환. `{input}` 없는 명령어는 바로 변환. `token.ts` `shouldComplete`·`completeName`. 사용자 실제 zeta 확인.
- **미리보기**: micromark + GFM (zeta 와 같은 라이브러리). InfoBox 카드(보드 아이콘, `라벨: 값`, `[이름]` 구역), `{{user}}` 강조(태그 속성 안은 제외), 보라 말풍선. 문단 안 엔터 = 줄바꿈. `"대사"`·OOC 꾸밈 없음.
- **(v0.3.0) 이모지 페이지**: 버튼 줄 맨 오른쪽 SVG 아이콘(웃는 얼굴 → 이모지, 밑줄 친 A → 서식)으로 서식↔이모지 전환(`Toolbar.page`, 탭 안 메모리). 이모지는 `zqcSettings.emojis`(없으면 `DEFAULT_EMOJIS` 11개), 설정 페이지에서 편집. `src/shared/emoji.ts`(`insertAtSelection`·`parseEmojis`·`sanitizeEmojis`, Intl.Segmenter → tsconfig lib 에 `ES2022.Intl`). `onPick` 은 `{type:"format"|"emoji"}`.
- **서식 버튼 줄**: 입력창 위, 채팅 iframe(`frame.pingpong.ai`)에서만 표시. (v0.3.0) B·I·S·H·─·❝·BI·확대 + `⋯`(목록·칸·```). InfoBox·`{{user}}` 버튼은 사용자 요청으로 제거(미리보기 렌더링은 유지). 선택 감싸기(앞뒤 공백 제외), 줄 중간 펜스는 줄바꿈 보탬, H 순환, 인용·목록 토글. `@` 서술자 선택 중·`/` 팝업 중 숨김. 입력창 크기 변화(ResizeObserver) 따라 재배치. 설정 `zqcSettings.toolbar`로 끄기.
- **`/` 팝업**: 기본 명령어 7개(act·say·think·ooc·time·scene·cont — v0.3.0 에서 both 제거). (v1.0.1) `/ooc`·`/cont` = `*(OOC: …)*`. 방향키 선택 자동 스크롤, 마우스는 실제로 움직일 때만 선택 변경.
- **커서 (v0.3.0)**: `/명령어` 를 내용 없이 적용하면 `{cursor}` 대신 첫 `{input}` 자리로 (`expand`). 내용이 있으면 `{cursor}`(보통 끝).
- **되돌리기**: textarea 는 `execCommand("insertText")` 로 바뀐 부분만 넣어 Ctrl/Cmd+Z 가능.
- **manifest**: content script matches 에 zeta 도메인 + `https://frame.pingpong.ai/*` + `all_frames`. 권한은 `storage` 만, `host_permissions` 없음(2026-12-10 제거).

## 실사용 확인 (사용자, 2026-12-03)
- 실제 zeta 채팅방(iframe 안)에서 `/` 팝업·버튼 줄·서식 적용 정상. 발견된 문제(버튼 폭, 스크롤, 마우스/방향키, InfoBox 후 위치)는 모두 수정·재확인됨.

## 기술 구조
- Manifest V3, TypeScript + esbuild(`scripts/build.mjs`, 배포는 minify) → `dist/`, vitest(happy-dom) 테스트 85개
- **(v1.2.0) 다국어 ko·en·ja**: `src/shared/i18n.ts`(`t`·`setLang`·`resolveLang`), `zqcSettings.lang`(없으면 자동 = 크롬 언어, 그 외 영어). 이름·소개는 `public/_locales`(`default_locale: en`).
- **(v1.2.0) 기본/내 명령어 분리**: 기본은 잠금 + 켜고 끄기 + 복사해서 수정, 중복·빈칸은 저장 막음. `commands.ts` `activeCommands`·`findProblems`·`migrateLegacy`. 기본 템플릿을 바꿀 때는 예전 문장을 `OLD_TEMPLATES` 에 넣어야 예전 목록이 제대로 변환됨.
- 저장: `chrome.storage.sync` — `zqcUserCommands`(`{ custom, off }`), `zqcSettings`(`{ toolbar, emojis?, lang? }`), 예전 `zqcCommands` 는 새 키가 없을 때만 읽고 지우지 않음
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
- 설명서: Claude Docs 문서 https://claude.ai/artifact/KqA57KfepvTPm7F2Cw1VzK (v0.3.2 기준, 사진 7장)
- 프로젝트 위치: `~/Documents/zeta-quick-command`, GitHub `hynje/zeta-quick-command`
- **push**: 2026-12-03 부터 `gh`(brew 설치) 로그인 완료(계정 hynje, git 자격 증명도 gh) → Claude 가 셸에서 `git push` 가능. 사용자는 GitHub Desktop 도 씀
- 버전은 `package.json` 하나로 관리, zeta 로고·상표 사용 안 함
- 사용자 확인 방법: `npm run build` → `chrome://extensions` 에서 ↻ → zeta 탭 새로고침
- `CLAUDE.md` 는 git 에 올림. 개인용 `CLAUDE.local.md`·`.claude/settings.local.json` 은 `.gitignore` 에 등록(2026-12-04)
- 기존 사용자의 저장된 명령어 목록엔 `/both` 가 남을 수 있음 → 설정에서 **기본값으로** → **저장** 안내(README 에도 있음)

## 다음 할 일 (후보)
00000. **[진행 중] v1.2.0 출시** (2026-12-25). 완료: 버전 1.2.0, CHANGELOG·ROADMAP·listing.md, 스토어 스크린샷 ⑤, zip `release/zeta-quick-command-v1.2.0.zip`. 남음: 커밋·push·태그·GitHub 릴리스(사용자 확인 뒤) → 스토어 제출(사용자: zip, 스크린샷 ⑤, 한국어 설명 갱신, 영어·일본어 설명 추가) → 설명서(Claude Docs) 갱신(버전, 설정 화면 사진, 기본/내 명령어, 언어). zeta 영어·일본어 화면의 상태창 제목은 미확인(`Status`·`ステータス` 는 임의 번역).
0000. **[진행 중] v1.1.0 릴리스·문서 갱신** (2026-12-21). 1·2번 완료(버전 1.1.0, README·listing.md 갱신, zip `release/zeta-quick-command-v1.1.0.zip`, 커밋). 3번 push·태그·GitHub 릴리스 완료(2026-12-21). 스토어 제출 완료(사용자, 2026-12-21) — 검토 대기. 게시되면 특별히 할 일 없음(README·설명서는 이미 1.1.0 기준). 2026-12-21 사용자 캡처 3장으로 스토어 스크린샷 5장(① 목록 ② 한 줄 카드 ③ 서식 ④ 이모지 ⑤ 설정 — 번호 하나씩 밀림)·마키(좁은 목록 캡처 `src/popup-narrow.png`) 다시 만듦, 설명서도 v1.1.0 반영(버전·zip 이름·날짜·/명령어·서식 버튼 줄·수정 과정 여덟 번·1.1.0 행·알려진 제한·테스트 136, 사진 4장 교체: 소개=서식 줄, /명령어=목록·카드, 미리보기=카드 확대). 코드는 모두 커밋됨(`7898a56`·`dc913d1`·`ed9436d` + 출력 판단을 보내기 버튼으로·세로 위치 입력 상자 기준 고정, main, **push 안 함**), 사용자 실제 zeta 확인 완료. 바뀐 내용은 CHANGELOG "다음 버전 (미출시)" 에 전부 있음. 할 일:
   1. **버전 정하기(사용자 확인)**: 기능 변화가 커서 `1.1.0` 추천. `package.json`(+lock)만 수정. CHANGELOG 제목을 `## 1.1.0 — 날짜`, ROADMAP 의 `(미출시)` 2곳을 버전으로.
   2. **README**: `/명령어` 사용법(39~43행 — 팝업이 서식 버튼 줄 자리의 한 줄 카드, "미리보기" 제목·안내 줄 없음, `↵ 변환` 에 마우스 올리면 안내, 이름 단계 고른 줄 작은 미리보기, 내용 중간 수정해도 줄 끝까지 변환), 서식 버튼 줄(60행~ — 출력 중엔 숨김·입력 시작하면 보임, 입력 상자 왼쪽·zeta 아이콘 줄 높이), 알려진 제한(128행 "zeta 화면 구조가 바뀌면 위치가 어긋날 수 있음"에 아이콘 줄·보내기 버튼 셀렉터 의존 추가 검토, 새 대화방처럼 아이콘 줄이 없으면 서식 버튼 줄이 안 보임).
   3. **릴리스**: `npm run check` → `npm run zip` → 커밋 → 태그 `v<버전>` → push(main+태그) → `gh release create`(zip 첨부). 절차는 v1.0.1 때와 같음(log 2026-12-11).
   4. **스토어 제출은 사용자**: 대시보드에 새 zip 업로드. 업데이트 설명 문구 초안 제공. `docs/store/listing.md` 설명 글에 팝업·서식 버튼 줄 설명이 있으면 맞춰 고침. 스토어 스크린샷·마키(`docs/store/`)는 예전 팝업 모양 — 새 캡처를 받을지 사용자에게 물어볼 것.
   5. **설명서**(Claude Docs, https://claude.ai/artifact/KqA57KfepvTPm7F2Cw1VzK): 현재 버전·zip 이름·수정 과정 표(새 버전 행)·`/명령어`·미리보기·서식 버튼 줄 설명 갱신. 미리보기 사진(예전 큰 팝업)은 새 모양으로 바꿔야 함 → 사용자에게 새 캡처 요청(이름 고르는 목록, 내용 단계 한 줄 카드).
   - 결정(2026-12-21, 사용자): 변환 표시는 `↵ 변환` 유지, 미리보기 말풍선 줄바꿈 맞춤은 보류 유지 — 다시 묻지 않음.
000. **크롬 웹 스토어** — 2026-12-10 제출, **2026-12-11 게시**: https://chromewebstore.google.com/detail/jllplkpfmbfmhjljdkcglfddbmagpdhl . 게시 후 갱신(README 설치를 스토어 우선으로, ROADMAP·listing.md·설명서) 완료. 새 버전도 매번 검토(작은 수정은 보통 1~며칠, 권한 추가 시 더 오래 + 기존 사용자 권한 재동의 → `storage` 하나 유지). (준비 과정:) 체크리스트: ① 아이콘 ✅ ② `host_permissions` 제거 ✅(content_scripts.matches 만으로 충분, fetch·tabs 없음) ③ 이름 `빠른 명령어 for zeta` + 설명에 "(비공식 확장)" ✅ ④ 버전 1.0.0 ✅ — 커밋·태그 v1.0.0·GitHub 릴리스(zip) 완료 ⑤ 개발자 계정(5달러·2단계 인증·비판매자 신고) ⑥ 등록 정보 — 설명·카테고리·개인정보 답안은 `docs/store/listing.md` 에 작성 ✅, 프로모션 타일 `promo-small.png`(440×280)·`promo-marquee.png`(1400×560, 오른쪽에 실제 팝업 화면)와 스크린샷 `screenshot-1~4.png`(1280×800, 위에 제목·한 줄 설명 + 사용자 캡처 잘라 넣음) ✅ — **흰 바탕·효과 없는 담백한 스타일**(사용자: 어두운 그라데이션·빛 효과는 'AI 티'가 남). 원본 SVG + `docs/store/src/*.png`, `npm run store-images` ⑦ 개인정보 탭 답안 ✅, 방침 `PRIVACY.md`(URL: GitHub blob main/PRIVACY.md) ✅ — 사용자는 개발자 계정 만드는 중 ⑧ 승인 후 README·설명서·ROADMAP 갱신.
   - 아이콘: 사용자가 여러 시안(보라 말풍선+/, 말풍선 속 Z/ , 얇은 획 버전) 중 **보라 키캡에 흰 `/Z`** 로 확정. 원본 `assets/icon/icon-large.svg`(48·128)·`icon-small.svg`(16·32, 픽셀 맞춤), `npm run icons`(rsvg-convert) → `public/icons/`. manifest `icons`·`action.default_icon` 연결. 미커밋.
00. ~~`/명령어` 두 단계~~ — 2026-12-07 사용자 실제 zeta 확인 완료, 사용자가 커밋·push(`8edd41e`). v0.3.2 로 릴리스함(https://github.com/hynje/zeta-quick-command/releases/tag/v0.3.2). 설명서 /명령어 사용법·수정 과정 표 갱신함. 설명서 /명령어 사진을 고르기·변환 두 장으로 교체함. 미리보기 항목 사진도 새 문구(Tab/Enter 변환) 사진으로 교체 — 설명서 사진 모두 최신.
0-0. ~~설명서 v0.3.2 반영~~ — 2026-12-07 완료(현재 버전·설치 zip 이름·수정 과정 문장·표 0.3.2).
0-0-1. ~~설명서 v1.0.0 갱신~~ — 2026-12-10 완료: 문서 이름·제목 `빠른 명령어 for zeta 설명서`, 날짜, 현재 버전 v1.0.0, 설치 zip 이름, 설치 안내(스토어 준비 중), 권한 문구(설계 원칙·부록 표), 설정 아이콘 설명, 수정 과정(여섯 번 버전, 1.0.0 행 추가), 앞으로 할 일, 테스트 106개. 스토어 등록되면 설치 방법을 스토어 기준으로 다시 고칠 것.
0-1. **설명서**(Claude Docs, https://claude.ai/artifact/KqA57KfepvTPm7F2Cw1VzK): v1.0.1 기준 최신(2026-12-11: `/ooc`·`/cont` 표·소개 문장, 현재 버전, zip 이름, 수정 과정 일곱 번·1.0.1 행. 사진은 v0.3.2 때 것 — 기능 화면은 같음). 사용자 검토·추가 수정 요청 대기. 사진: 소개=버튼 줄, 설치=extensions 위쪽 줄, /명령어=고르기·변환 단계 2장, 미리보기=`/think 속마음 입니다.`(새 문구), 이모지=⋯ 메뉴, 설정=설정 페이지. 새 버전마다 현재 버전·설치 zip 이름·수정 과정 표 갱신. 원본 캡처는 대화 첨부(이미지)였고 잘라낸 PNG 는 scratchpad(휘발).
1. 입력창이 textarea 인지 확정(지금 동작으로 보아 textarea 로 추정). contenteditable 이면 선택 감싸기 미지원
2. `@캐릭터`/`@` 가 내 메시지에서 어떻게 보이는지 확인 후 미리보기 반영
3. ROADMAP 1단계 남은 것: Enter 가로채기 순서, SPA 이동·모바일 폭 팝업 위치
4. ROADMAP 2단계 이후 (전체 미리보기 토글, `Ctrl+/` 팔레트, 별칭 등)
5. 새 버전 낼 때: `package.json` 버전 → CHANGELOG → `npm run zip` → 커밋·태그 `v<버전>` push → `gh release create` 에 zip 첨부 → **스토어 대시보드에 zip 업로드·제출(사용자, 검토 후 자동 업데이트)** → 설명서 현재 버전·수정 과정 갱신

## 완료 (2026-12-07)
- 버튼 줄 고정 8개가 좁은 화면(485px)에서 6개만 보이던 문제: `RIGHT_RESERVED` 170→162, 간격 2px·최소 폭 26px (470px 이상이면 8개). 사용자 확인.
- 서식 버튼 선택 처리: 선택 글은 지우지 않음, 제목·인용·목록 여러 줄 적용(제목은 첫 줄 기준 통일 — 사용자 결정). 사용자 확인.
- v0.3.1 릴리스: https://github.com/hynje/zeta-quick-command/releases/tag/v0.3.1 (zip 첨부)

## 열린 질문
- 없음
