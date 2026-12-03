# 프로젝트 현황 — Zeta 빠른 명령어

_마지막 갱신: 2026-12-03 (v0.2.0 작업)_

## 목표
AI 채팅 사이트 zeta(zeta-ai.io)에서 동작하는 크롬 확장 프로그램.
대화 명령어를 빠르게 입력하고, 넣기 전에 결과를 미리 볼 수 있게 한다.

## 현재 버전: v0.2.0 (브랜치 `feat/zeta-preview`, main 미병합)
- 미리보기: micromark + GFM (zeta 와 같은 라이브러리), InfoBox 카드, `{{user}}` 강조, 보라 말풍선 모양. `"대사"`·OOC 꾸밈 제거
- 입력창 위 서식 버튼 줄 (`src/shared/format.ts` + `src/content/toolbar.ts`), `@`·`/` 중 숨김, 설정 `zqcSettings.toolbar`
- manifest: `frame.pingpong.ai` + `all_frames` (zeta 채팅 iframe)

### v0.1.0 기능 (유지)
- 입력창에 `/` 입력 → 명령어 목록 + 미리보기 팝업 (입력창 위에 표시)
- ↑↓ 선택, Tab/Enter 적용(Enter로 메시지가 전송되지 않게 가로챔), Esc 닫기, 한글 조합 중엔 무시
- 기본 명령어 8개
  | 명령어 | 결과 |
  |---|---|
  | `/act 내용` | `*내용*` (행동/지문) |
  | `/say 내용` | `"내용"` (대사) |
  | `/both 내용` | `*내용* "▮"` (지문 + 대사, 커서가 따옴표 안) |
  | `/think 내용` | `*('내용')*` (속마음) |
  | `/ooc 내용` | `(OOC: 내용)` |
  | `/time 내용` | `*시간이 흘러 내용.*` + 줄바꿈 |
  | `/scene 내용` | `*[장면 전환: 내용]*` + 줄바꿈 |
  | `/cont 내용` | `(OOC: 방금 장면을 자연스럽게 이어서 진행해 줘. 내용)` |
- 템플릿 변수: `{input}` = 명령어 뒤 내용, `{cursor}` = 변환 후 커서 위치
- 설정 페이지(툴바 아이콘/옵션): 명령어 추가·수정·삭제, 실시간 미리보기, 저장 시 열린 탭에 즉시 반영
- 미리보기 서식: `*지문*` 회색 기울임, `"대사"` 강조, `(OOC: …)` 파랑

## 기술 구조
- Manifest V3, 권한은 `storage` + zeta 도메인만
- TypeScript + esbuild(`scripts/build.mjs`) → `dist/`, vitest(happy-dom) 테스트
- 저장: `chrome.storage.sync` 키 `zqcCommands`
- 주요 파일
  - `src/shared/commands.ts` 기본 명령어, 템플릿 확장(`expand`), 정리(`sanitize`)
  - `src/shared/render.ts` 미리보기 HTML (한 번에 토큰화해서 태그 속 따옴표 재치환 버그 방지)
  - `src/content/token.ts` `/명령어 내용` 파싱 — 줄 시작·공백·기호 뒤의 `/`만 인식 (URL·분수·단어 중간 무시)
  - `src/content/editor.ts` textarea/contenteditable 읽기·쓰기 (React 대응: 네이티브 setter + input 이벤트)
  - `src/content/palette.ts` 팝업 UI, `src/content/index.ts` 이벤트 연결
  - `src/options/index.ts` 설정 페이지

## 결정 사항
- 프로젝트 위치: `~/Documents/zeta-quick-command`
- git: GitHub 원격 `hynje/zeta-quick-command` 연결, push 완료 (2026-12-03, 사용자가 직접)
- 버전은 `package.json` 하나로 관리 (빌드 시 manifest에 주입)
- zeta 비공식 확장이므로 zeta 로고·상표 사용 안 함

## 검증 상태
- 단위 테스트 14개 통과, 타입체크·빌드 통과
- 빌드된 확장을 Chromium에 실제 로드해 목업 페이지(zeta-ai.io URL로 가장)에서 동작 확인
- **실제 zeta: 채팅·입력창이 `frame.pingpong.ai` iframe 안 → 현재 manifest 로는 동작 안 함** (2026-12-03 확인)

## 다음 할 일
1. **사용자가 크롬에서 dist/ 다시 로드 → 실제 zeta 채팅방에서 확인**: `/` 팝업, 서식 버튼 줄 위치(zeta 아이콘·@ 선택 줄과 안 겹치는지), 전송 결과
2. iframe 안 입력창이 textarea 가 아니면 `editor.ts` 수정
3. `@캐릭터`/`@` 가 내 메시지에서 어떻게 보이는지 확인 후 미리보기 반영
4. 브랜치 `feat/zeta-preview` 병합·push (사용자 결정)

## 열린 질문
- (답 받음) 사용자가 zeta 서식 목록을 줌 → `memory/zeta-syntax.md`. 목적은 "미리보기를 zeta 화면과 똑같이" 로 확정. 구현 방식 논의 중
