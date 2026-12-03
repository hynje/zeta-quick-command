# zeta 미리보기 일치 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/명령어` 미리보기가 실제 zeta 채팅 화면과 같은 규칙·모양으로 보이게 하고, 입력창 위 서식 바로가기 버튼 줄을 추가하며, 확장이 zeta 채팅 iframe 안에서 동작하게 한다.

**Architecture:** `src/shared/render.ts` 를 micromark + GFM 기반으로 바꾸고, 변환된 HTML 에 zeta 전용 후처리(InfoBox 카드, `{{user}}` 강조)를 한다. 모양은 `public/content.css` 하나로 팔레트와 설정 페이지가 공유한다. manifest 에 `frame.pingpong.ai` 를 추가하고 `all_frames` 로 iframe 안에서도 실행한다.

**Tech Stack:** TypeScript, esbuild(iife, chrome110), vitest + happy-dom, `micromark@^4`, `micromark-extension-gfm@^3`

**Spec:** `docs/superpowers/specs/2026-12-03-zeta-preview-design.md` (서식 목록: `memory/zeta-syntax.md`, README "zeta 서식 문법")

## Global Constraints
- 작업 후 항상 `npm run check` 통과.
- 순수 로직은 `src/shared` 에 두고 테스트 추가. DOM 조작은 `editor.ts`, UI 는 `palette.ts` 에만.
- UI 문구·주석·커밋 메시지는 한국어.
- 버전은 `package.json` 만 수정 → `0.2.0`. 변경 사항은 `CHANGELOG.md` 에 기록, 끝난 ROADMAP 항목 체크, `memory/project.md`·`log.md` 갱신.
- 권한 최소화: 새 호스트는 `https://frame.pingpong.ai/*` 하나만.
- 사용자 입력 HTML 은 절대 실행되지 않아야 함 (micromark 기본값 `allowDangerousHtml: false`, `allowDangerousProtocol: false` 유지).

## Review Focus
1. `<script>`·`<img onerror>` 같은 HTML 이 입력에 섞임 → 글자 그대로 이스케이프되어 보임. (Task 1 테스트)
2. 닫는 ```` ``` ```` 없이 끝난 InfoBox → 문서 끝까지를 내용으로 한 카드로 보임 (micromark 가 문서 끝에서 코드 블록을 닫음). (Task 2 테스트)
3. InfoBox 안에 `:` 없는 줄 → 라벨 없이 값만 있는 줄로 보임, 사라지지 않음. (Task 2 테스트)
4. `* 목록` 과 줄 시작 `*지문*` 이 섞인 입력 → 앞은 목록, 뒤는 기울임. (Task 1 테스트)
5. 코드 블록 안 줄바꿈 → `<br>` 로 바뀌지 않고 `<pre>` 안 줄바꿈 그대로. (Task 1 테스트)

---

### Task 1: micromark 기반 렌더러

**Files:**
- Modify: `package.json` (dependencies 추가), `src/shared/render.ts`
- Create: `tests/render.test.ts` (기존 `tests/shared.test.ts` 의 `renderPreview` describe 블록은 이 파일로 옮기고 새 동작에 맞게 교체)

**Interfaces:**
- Produces: `renderPreview(text: string): string` — 시그니처 그대로 유지(호출처 `palette.ts:81`, `options/index.ts:22` 변경 없음). `escapeHtml(s: string): string` 도 그대로 유지(`palette.ts` 가 사용).

- [ ] **Step 1: 의존성 설치** — `npm install micromark@^4 micromark-extension-gfm@^3` (dependencies 로).

- [ ] **Step 2: 실패하는 테스트 작성** — `tests/render.test.ts`, 각 `it` 은 `renderPreview` 결과에 대한 `toContain` 단언:
  - `"*웃는다*"` → `<em>웃는다</em>`
  - `"**굵게**"` → `<strong>굵게</strong>`
  - `"***둘다***"` → `<em><strong>둘다</strong></em>`
  - `"~취소~"` → `<del>취소</del>` (한 개 물결)
  - `"제목\n---"` → `<h2>제목</h2>`
  - `"# 큰"` / `"### 작은"` → `<h1>큰</h1>` / `<h3>작은</h3>`
  - `"가\n\n***\n\n나"` → `<hr />`
  - `"* 하나\n*지문*"` → `<li>하나` 와 `<em>지문</em>` 둘 다 포함 (Review Focus 4)
  - ``"`칸`"`` → `<code>칸</code>`
  - `">인용"` → `<blockquote>`
  - `'"안녕" (OOC: 길게)'` → `zqc-dlg`, `zqc-ooc` 를 **포함하지 않음** (꾸밈 삭제 확인)
  - `"<script>x</script><img src=x onerror=y>"` → `&lt;script&gt;`, `&lt;img` 포함, `<script` · `<img` 불포함 (Review Focus 1)
  - `"첫 줄\n둘째 줄"` → `첫 줄<br />` 포함 (문단 안 줄바꿈 = 줄바꿈)
  - `"```\na\nb\n```"` → `<pre><code>a\nb` 포함, `<br` 불포함 (Review Focus 5)

- [ ] **Step 3: 실패 확인** — `npx vitest run tests/render.test.ts` → 위 단언 다수 FAIL.

- [ ] **Step 4: 구현** — `renderPreview` 는 `micromark(text, { extensions: [gfm()], htmlExtensions: [gfmHtml()] })`. 문단 안 줄바꿈 → `<br />` 는 html extension 의 `exit.lineEnding` 처리기로 구현(문단 안일 때만, 코드 블록 안은 그대로). zeta 화면에서 한 메시지 안 줄바꿈이 그대로 보였기 때문(설계 문서 조사 결과). 기존 정규식 토큰화·`\n→<br>` 치환은 삭제.

- [ ] **Step 5: 통과 확인** — `npm test` → 전부 PASS.

- [ ] **Step 6: 커밋** — `git add package.json package-lock.json src/shared/render.ts tests/` → `git commit -m "미리보기를 micromark+GFM 기반으로 교체"`

---

### Task 2: InfoBox 카드와 `{{user}}` 강조

**Files:**
- Modify: `src/shared/render.ts`
- Test: `tests/render.test.ts`

**Interfaces:**
- Consumes: Task 1 의 `renderPreview`.
- Produces: 출력 HTML 클래스 (Task 3 CSS 가 사용):
  - 카드: `<details class="zqc-infobox" open><summary class="zqc-infobox-title">상태창</summary>` … `</details>`
  - 구역 제목 `[이름]` 줄: `<div class="zqc-ib-section">이름</div>`
  - `라벨: 값` 줄: `<div class="zqc-ib-row"><span class="zqc-ib-label">라벨</span> <span class="zqc-ib-value">값</span></div>`
  - `:` 없는 줄: `<div class="zqc-ib-row"><span class="zqc-ib-value">줄</span></div>`
  - `{{user}}`: `<span class="zqc-user">{{user}}</span>`

- [ ] **Step 1: 실패하는 테스트 작성**
  - `"```InfoBox\n시간: 밤\n[민지]\n기분: 좋음\n```"` → `zqc-infobox`, `<span class="zqc-ib-label">시간</span>`, `<span class="zqc-ib-value">밤</span>`, `<div class="zqc-ib-section">민지</div>` 포함, `language-InfoBox` 불포함
  - `"```InfoBox\n시간: 밤"` (닫는 펜스 없음) → `zqc-infobox` 와 `밤` 포함 (Review Focus 2)
  - `"```InfoBox\n메모 없음\n```"` → `<div class="zqc-ib-row"><span class="zqc-ib-value">메모 없음</span></div>` (Review Focus 3)
  - `"```InfoBox\n이름: <b>\n```"` → `&lt;b&gt;` 포함 (이스케이프 유지)
  - `"{{user}}는 웃었다"` → `<span class="zqc-user">{{user}}</span>` 포함
  - 일반 코드 블록 ```` "```\na: b\n```" ```` → `zqc-infobox` 불포함

- [ ] **Step 2: 실패 확인** — `npx vitest run tests/render.test.ts`

- [ ] **Step 3: 구현** — micromark 출력에서 `<pre><code class="language-InfoBox">(…)</code></pre>` 를 찾아 카드로 바꾸는 함수 `renderInfoBox(escapedBody: string): string` (모듈 내부). 내용은 이미 이스케이프돼 있으므로 다시 이스케이프하지 않음. 줄 분리 후 빈 줄 무시, `[…]` 는 구역, 첫 `:` 기준으로 라벨/값 분리. 그다음 `{{user}}` 를 강조 span 으로 치환.

- [ ] **Step 4: 통과 확인** — `npm test` → PASS.

- [ ] **Step 5: 커밋** — `git commit -am "미리보기에 InfoBox 카드와 {{user}} 강조 추가"`

---

### Task 3: zeta 모양 CSS

**Files:**
- Modify: `public/content.css`, `src/content/palette.ts:19` (미리보기 body 에 `zqc-bubble` 클래스 추가), `src/options/index.ts:16` (설정 미리보기 `<div class="pv">` 에 `zqc-bubble` 클래스 추가; `options.html` 은 이미 `content.css` 를 링크함)

**Interfaces:**
- Consumes: Task 2 의 클래스 이름들, micromark 기본 태그(`em strong del h1 h2 h3 hr ul li code pre blockquote p`).

- [ ] **Step 1: CSS 작성** — 모든 규칙은 `.zqc-bubble` 하위로 한정(zeta 페이지 스타일과 충돌 방지). 값은 2026-12-03 실제 화면 스크린샷 기준 근삿값:
  - `.zqc-bubble`: 배경 `#6450e6`, 글자 `#fff`, `border-radius: 16px`, `padding: 8px 12px`, `max-height: 240px; overflow-y: auto`
  - `em`: `color: rgba(255,255,255,.6); font-style: italic`
  - `h1/h2/h3`: `1.5em / 1.3em / 1.15em`, `font-weight: 700`, 위아래 여백 `.3em`
  - `hr`: `border: 0; border-top: 1px solid rgba(255,255,255,.3)`
  - `code`(인라인): 배경 `rgba(0,0,0,.25)`, `border-radius: 4px`, `padding: 0 4px`
  - `pre`: 배경 `rgba(0,0,0,.25)`, `border-radius: 12px`, `padding: 8px 12px`, `white-space: pre-wrap`
  - `blockquote`: `margin: 0; padding-left: 10px; border-left: 3px solid rgba(255,255,255,.5)`
  - `p, ul`: `margin: 0`, `ul`: `padding-left: 1.2em`
  - `.zqc-infobox`: 배경 `#2b2b31`, `border-radius: 12px`, `padding: 8px 12px`, 위아래 `8px`; `.zqc-ib-label` `#fff; font-weight: 700`; `.zqc-ib-value` `rgba(255,255,255,.7)`; `.zqc-ib-section` `font-weight: 700; margin-top: 4px`
  - `.zqc-user`: `color: #c9c0ff`
  - 기존 `.zqc-narr`, `.zqc-dlg`, `.zqc-ooc` 규칙 삭제.

- [ ] **Step 2: 눈으로 확인** — `npm run build` 후, scratchpad 에 `dist/content.css` 를 링크하고 README "zeta 서식 문법" 예시를 `renderPreview` 로 바꾼 HTML 을 `.zqc-panel.zqc-open > .zqc-preview-body.zqc-bubble` 안에 넣은 파일을 만들어 앱 내 브라우저로 열고, 2026-12-03 zeta 스크린샷과 비교(보라 말풍선, 회색 기울임, InfoBox 회색 카드).

- [ ] **Step 3: 검증** — `npm run check` → PASS.

- [ ] **Step 4: 커밋** — `git commit -am "미리보기 모양을 zeta 채팅 화면에 맞춤"`

---

### Task 4: 입력창 위 서식 바로가기 버튼 줄

**Files:**
- Create: `src/shared/format.ts`, `tests/format.test.ts`, `src/content/toolbar.ts`
- Modify: `src/content/token.ts` (+`tests/token.test.ts`), `src/content/editor.ts`, `src/content/index.ts`, `src/shared/storage.ts`, `src/options/index.ts`, `public/options.html`, `public/content.css`, `CLAUDE.md` ("UI 는 `palette.ts` 에만" → "UI 는 `palette.ts`·`toolbar.ts` 에만")

**Interfaces:**
- Produces (`src/shared/format.ts`):
  - `type FormatKind = "bold" | "italic" | "boldItalic" | "strike" | "heading" | "enlarge" | "divider" | "quote" | "list" | "inlineCode" | "codeBlock" | "infoBox" | "user"`
  - `interface Edit { text: string; selStart: number; selEnd: number }`
  - `applyFormat(text: string, selStart: number, selEnd: number, kind: FormatKind): Edit`
  - `FORMAT_BUTTONS: { kind: FormatKind; label: string; title: string }[]` — 순서: bold, italic, strike, heading, divider, quote, infoBox (여기까지 고정 노출), 이어서 boldItalic, enlarge, list, inlineCode, codeBlock, user. `title` 은 한국어 툴팁(예: "볼드 **텍스트**").
- Produces (`token.ts`): `isMentionAtCaret(text: string, caret: number): boolean` — 커서 앞 공백·줄바꿈 이후 단어가 `@` 로 시작하면 true.
- Produces (`editor.ts`): `getSelection(el: Editable): [number, number]`; `replaceText(el, next, caret, caretEnd = caret)` — 끝 인자 추가(기존 호출 그대로 동작).
- Produces (`storage.ts`): `SETTINGS_KEY = "zqcSettings"`, `interface Settings { toolbar: boolean }`, `loadSettings(): Promise<Settings>` (기본 `{ toolbar: true }`), `saveSettings(s: Settings): Promise<void>`, `onSettingsChanged(cb: (s: Settings) => void): void`.
- Produces (`toolbar.ts`): `class Toolbar { onPick: (kind: FormatKind) => void; showFor(el: Editable): void; hide(): void; get isOpen(): boolean }`.

- [ ] **Step 1: 실패하는 테스트 — `tests/format.test.ts`** (`|` 는 설명용 커서/선택 표기, 테스트에선 숫자로):
  - bold, 선택 `"가나다"` 중 `나`(1–2) → text `"가**나**다"`, sel `3–4` (선택 유지)
  - bold, 선택 없음 `"가|다"` → `"가****다"`, sel `3–3`
  - italic / boldItalic / strike / inlineCode → 각각 `*`, `***`, `~`, `` ` `` 로 같은 규칙
  - heading, `"제목"` 커서 1 → `"# 제목"`; 다시 → `"## 제목"`; `"### 제목"` → `"제목"` (순환). 여러 줄 중 커서가 있는 줄만 바뀜.
  - quote `"가\n나"` 커서 3(둘째 줄) → `"가\n>나"`; list → `"가\n* 나"`
  - enlarge `"제목"` 커서 2 → `"제목\n---"`
  - divider `"가"` 커서 1 → `"가\n\n***\n\n"`, 커서는 끝
  - codeBlock 선택 없음 `""` → ```` "```\n\n```" ````, 커서 4
  - infoBox 선택 없음 `""` → ```` "```InfoBox\n라벨: \n```" ````, 커서는 `라벨: ` 뒤(15); 선택 `"a: b"` → ```` "```InfoBox\na: b\n```" ````
  - user, 선택 `"민지"` in `"민지가"` → `"{{user}}가"`; 선택 없음 → 커서 위치 삽입, 커서는 `}}` 뒤
- [ ] **Step 2: 실패하는 테스트 — `tests/token.test.ts`** `isMentionAtCaret`: `"@"`/1 → true, `"안녕 @박"`/5 → true, `"a@b"`/3 → false(단어 중간), `"@박 안녕"`/5 → false, `""`/0 → false.
- [ ] **Step 3: 실패 확인** — `npm test` → 새 테스트 FAIL.
- [ ] **Step 4: 구현** — `format.ts`, `isMentionAtCaret`. 감싸기 규칙은 `(앞, 뒤)` 표식 쌍으로 한 함수에서, 줄 단위(heading/quote/list)는 커서 줄의 시작 위치를 찾아 접두어 처리.
- [ ] **Step 5: 통과 확인** — `npm test` → PASS.
- [ ] **Step 6: UI 연결**
  - `editor.ts`: `getSelection`, `replaceText` 끝 인자(textarea 는 `setSelectionRange(caret, caretEnd)`; contenteditable 은 기존처럼 끝 기준).
  - `toolbar.ts`: `.zqc-toolbar` 를 `position: fixed` 로 입력창 위쪽 왼쪽에 붙임. 폭은 `min(입력창 폭 - 200px, 내용 폭)`(오른쪽 zeta 아이콘 4개 자리 비움), 넘치는 버튼은 `⋯` 버튼의 펼침 메뉴로. 버튼 `mousedown` 에서 `preventDefault()`(입력창 포커스 유지).
  - `index.ts`: `focusin`/`input`/`keyup`/`click` 에서 대상이 편집 요소이고 설정 `toolbar` 가 켜져 있고 팔레트가 닫혀 있고 `!isMentionAtCaret(...)` 이면 `toolbar.showFor(el)`, 아니면 `hide()`. `focusout` 에서 숨김(팔레트와 같은 100ms 지연). `onPick` → `getSelection` → `applyFormat` → `replaceText(el, e.text, e.selStart, e.selEnd)`. resize/scroll 재배치에 포함.
  - `content.css`: `.zqc-toolbar` 는 `.zqc-panel` 과 같은 배경·테두리, 버튼 28px 정사각형, 간격 4px, hover 배경 `#3a3a44`.
  - 설정: `options.html` 상단에 체크박스 "입력창 위 서식 버튼 표시", `options/index.ts` 에서 `loadSettings`/`saveSettings` 로 연결.
  - `CLAUDE.md` UI 규칙 문구 수정.
- [ ] **Step 7: 눈으로 확인** — Task 3 의 scratchpad 확인 파일에 `<textarea>` 를 추가하고 `dist/content.js` 를 넣어(chrome API 없으면 설정은 기본값으로 동작해야 함 — `loadSettings` 가 예외 시 기본값 반환) 앱 내 브라우저에서 버튼 클릭 → 서식 삽입, `@` 입력 시 버튼 줄 숨김 확인.
- [ ] **Step 8: 검증** — `npm run check` → PASS.
- [ ] **Step 9: 커밋** — `git add -A src tests public CLAUDE.md && git commit -m "입력창 위 서식 바로가기 버튼 줄 추가"`

---

### Task 5: zeta 채팅 iframe 안에서 실행 + 마무리

**Files:**
- Modify: `public/manifest.json`, `package.json`(version `0.2.0`), `CHANGELOG.md`, `docs/ROADMAP.md`, `README.md`(첫 문단 예시·설명에서 OOC 강조 언급 정리), `memory/project.md`, `memory/log.md`

- [ ] **Step 1: manifest** — `host_permissions` 와 `content_scripts[0].matches` 에 `"https://frame.pingpong.ai/*"` 추가, `content_scripts[0]` 에 `"all_frames": true`.

- [ ] **Step 2: 빌드 확인** — `npm run check` → PASS, `dist/manifest.json` 에 위 값과 `"version": "0.2.0"` 포함.

- [ ] **Step 3: 실사용 확인 (사용자)** — 사용자에게 요청: 크롬에서 `dist/` 를 다시 로드 → zeta 채팅방에서 입력창에 `/act 테스트` → 팝업·미리보기가 뜨는지, Tab 적용 후 전송 시 `*테스트*` 가 기울임으로 보이는지. 입력창 위 버튼 줄이 뜨는지, zeta 아이콘·`@` 서술자 선택 줄과 겹치지 않는지, 버튼으로 넣은 서식이 그대로 전송되는지. 입력창이 textarea 가 아니어서 동작이 이상하면 결과를 받아 `editor.ts` 수정을 별도 작업으로 기록(이번 계획 범위 밖 — iframe 안 DOM 은 이 세션 브라우저로 볼 수 없음).

- [ ] **Step 4: 문서** — CHANGELOG `0.2.0`: 미리보기 zeta 일치(micromark+GFM, InfoBox, `{{user}}`), `"대사"`·OOC 꾸밈 제거, 입력창 위 서식 버튼 줄(설정에서 끄기 가능), iframe 지원. README 사용법에 버튼 줄 설명 추가. ROADMAP 1단계 "zeta 의 실제 서식 규칙 확인 후 미리보기 스타일 맞추기" 체크. memory 갱신.

- [ ] **Step 5: 커밋** — `git add -A && git commit -m "zeta 채팅 iframe 지원, v0.2.0"` (설계·계획 문서와 memory 포함)
