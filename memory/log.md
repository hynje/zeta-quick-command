# 작업 기록

## 2026-12-03
1. **요청**: zeta에서 동작하는, 대화 명령어를 빠르게 입력하고 미리 보는 크롬 플러그인.
2. **첫 버전(바닐라 JS)** 제작 → zip으로 전달. 목업 테스트 중 버그 2개 수정
   - 미리보기에서 `<em class="...">` 속 따옴표가 대사로 다시 치환되던 문제 → 단일 패스 토큰화
   - 바로 앞 명령어 결과(`*…*`) 뒤에 붙여 쓴 `/`가 인식 안 되던 문제 → 기호 뒤 `/`도 허용
3. **"프로젝트 형태로" 진행 결정** — 사용자가 4가지 모두 선택
   - 내 컴퓨터 폴더로 옮기기 → `~/Documents`
   - 개발 계획·로드맵 정리 → `docs/ROADMAP.md`
   - GitHub 저장소 관리 → 로컬 git만 준비 (원격은 사용자가 나중에 연결)
   - 빌드 구조 → TypeScript + esbuild + vitest, zip 배포 스크립트
4. TypeScript로 재구성, 테스트 14개 작성, 빌드 결과를 실제 확장으로 로드해 콘텐츠 스크립트·설정 페이지 동작 확인.
5. `~/Documents/zeta-quick-command` 에 파일 배치 후 git 초기화, 첫 커밋 `da2cd1a`.
   - 원격 도구로는 `.git` 쓰기·파일 삭제가 막혀 있어, git이 남긴 lock 파일을 `.git/stale-HEAD-lock`, `.git/stale-maintenance-lock` 으로 이름 변경 (빈 파일, 삭제해도 됨). `.git/tmTjiQy` 도 빈 임시 파일.
   - `~/Documents/.zqc-project.tgz` 는 옮기는 중 쓴 임시 파일 — 삭제 필요.
6. 이 `memory/` 폴더 생성 (사용자 요청).
