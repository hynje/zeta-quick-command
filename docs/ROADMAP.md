# 로드맵

## 현재 상태 — v0.3.2
- [x] `/명령어` 입력 시 목록 + 미리보기 팝업
- [x] 지문·대사·OOC 등 기본 명령어 7개(v0.3.0 에서 `/both` 제거), `{input}` / `{cursor}` 템플릿
- [x] Tab/Enter 적용 시 메시지 전송 막기, 한글 입력(IME) 조합 중엔 무시
- [x] 고르기(`/think ` 까지)와 변환을 두 단계로 나눠 내용을 쓰며 미리보기 (v0.3.2)
- [x] 설정 페이지에서 명령어 추가·수정·삭제, 실시간 미리보기, 모든 탭에 즉시 반영
- [x] TypeScript + esbuild 빌드, vitest 단위 테스트, 배포 zip 스크립트

## 1단계 — 실제 zeta 환경 검증 (최우선)
목업 페이지에서만 확인했으므로 실제 사이트에서 먼저 확인합니다.
- [ ] zeta 입력창이 textarea 인지 contenteditable 인지 확인, 값 변경이 앱 상태에 반영되는지(전송 시 변환된 내용이 가는지)
- [ ] Enter 가로채기가 zeta 의 전송 단축키보다 먼저 동작하는지
- [ ] 페이지 이동(SPA 라우팅)·모바일 폭에서 팝업 위치
- [x] zeta 의 실제 서식 규칙 확인 후 미리보기 스타일(`render.ts`, `content.css`)을 zeta 와 같게 맞추기 (v0.2.0)
- [x] 채팅·입력창이 `frame.pingpong.ai` iframe 안에 있음 확인 → manifest 에 추가, `all_frames` (v0.2.0, 사용자가 실제 채팅방에서 팝업·버튼 줄 동작 확인)
- [x] 입력창 위 서식 바로가기 버튼 줄 (v0.2.0)
- [ ] 발견된 이슈를 `src/content/editor.ts` 에 사이트 전용 처리로 반영

## 2단계 — 사용성
- [x] 서식 버튼 줄 다음 페이지: 이모지 바로 입력, 설정에서 목록 편집 (v0.3.0)
- [ ] 입력창 전체 미리보기 토글 (명령어 외에 지금 쓰는 메시지 전체가 어떻게 보일지)
- [ ] 단축키로 팔레트 열기 (예: `Ctrl+/`) — 명령어 이름을 몰라도 고르기
- [ ] 명령어 즐겨찾기·최근 사용 순 정렬
- [ ] 명령어 별칭(예: `/a` = `/act`)
- [ ] 설정에서 드래그로 순서 변경
- [ ] 명령어 가져오기/내보내기 (JSON) — 다른 PC·다른 사람과 공유

## 3단계 — 확장 기능
- [ ] 캐릭터(채팅방)별 명령어 세트
- [ ] 템플릿 변수 추가: `{user}`(내 이름), `{char}`(캐릭터 이름), `{date}`
- [ ] 다크/라이트 테마를 zeta 화면에 맞춰 자동 전환
- [ ] 다국어(영어) UI

## 4단계 — 배포
- [x] 아이콘(16/32/48/128) 제작 → `public/icons/`, manifest 에 등록
- [x] 개인정보처리방침 페이지 (`PRIVACY.md`)
- [x] GitHub 릴리스로 zip 배포 (v0.3.1 부터, 빌드 없이 설치 가능)
- [x] 크롬 웹 스토어 등록 (v1.0.0, 2026-12-11 게시): https://chromewebstore.google.com/detail/jllplkpfmbfmhjljdkcglfddbmagpdhl
- [ ] GitHub Actions: PR 마다 `npm run check`, 태그 시 release zip 첨부

## 참고 / 결정 사항
- 권한은 `storage` 하나만 요청, 스크립트는 zeta 도메인과 채팅 iframe(`frame.pingpong.ai`)에서만 실행 (스토어 심사·사용자 신뢰를 위해 최소화, `host_permissions` 없음)
- 명령어는 `chrome.storage.sync` 에 저장 — 같은 구글 계정의 크롬끼리 동기화 (항목당 8KB, 전체 100KB 제한)
- zeta 비공식 확장이므로 이름·아이콘에 zeta 로고·상표를 쓰지 않음
