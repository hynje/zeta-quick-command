# 프로젝트 메모 (AI 도우미용)

- zeta(zeta-ai.io) 채팅용 크롬 확장 프로그램, Manifest V3, TypeScript + esbuild.
- 작업 후 항상 `npm run check` (typecheck + vitest + build) 통과 확인.
- 순수 로직(파싱·템플릿·렌더)은 `src/shared`, `src/content/token.ts` 에 두고 테스트를 함께 추가.
- DOM 조작은 `src/content/editor.ts`, UI 는 `palette.ts`·`toolbar.ts` 에만.
- 버전은 `package.json` 만 수정 (빌드 시 manifest 에 주입). 변경 사항은 CHANGELOG.md 에 기록.
- 계획은 docs/ROADMAP.md — 끝난 항목은 체크.
- UI 문구와 주석은 한국어.
- 작업 맥락은 `memory/` 에 기록: `project.md`(현황·결정·다음 할 일), `log.md`(날짜별 작업 기록). 작업 시작 시 읽고, 끝나면 갱신.
