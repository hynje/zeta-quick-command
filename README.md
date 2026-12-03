# Zeta 빠른 명령어

zeta 채팅창에서 `/명령어`로 지문·대사·OOC 같은 서식을 빠르게 입력하고, 넣기 전에 결과를 미리 보는 크롬 확장 프로그램입니다.

```
/act 미소 짓는다      →  *미소 짓는다*
/both 고개를 든다     →  *고개를 든다* "▮"
/ooc 좀 더 길게       →  (OOC: 좀 더 길게)
```

## 사용법
- 입력창에 `/`를 치면 명령어 목록과 **미리보기**가 뜹니다.
- **↑ ↓** 선택 · **Tab / Enter** 적용(이때 메시지는 전송되지 않음) · **Esc** 닫기
- 툴바 아이콘 → 설정에서 명령어 추가·수정. 템플릿의 `{input}`은 명령어 뒤 내용, `{cursor}`는 변환 후 커서 위치입니다.

## zeta 서식 문법

zeta 채팅 메시지에서 쓸 수 있는 서식입니다. 명령어 템플릿을 만들 때 참고하세요. zeta는 메시지를 마크다운(GFM)으로 표시합니다.

| 입력 | 결과 |
|---|---|
| 텍스트 다음 줄에 `---` | 확대체 (큰 글씨) |
| `*텍스트*` | 상황 설명 (기울임체) |
| `**텍스트**` | 볼드체 |
| `***텍스트***` | 볼드체 + 기울임 |
| 두 텍스트 사이 줄에 `***` | 구분선 |
| `* 텍스트` | 목록 |
| `` `텍스트` `` | 사각형 칸 안에 텍스트 (한 줄) |
| ` ```텍스트``` ` | 모서리가 둥근 사각형 (여러 줄 가능) |
| ` ```InfoBox 텍스트``` ` | 접기·펼치기가 되는 정보창 (상태창에 쓰임) |
| `~텍스트~` | 취소선 |
| `# 텍스트` | 큰 글씨. `#`이 많을수록 조금씩 작아지며 최대 `###`까지 |
| `>텍스트` | 텍스트 옆에 선 (인용문) |
| `{{user}}` | 유저 이름. 플롯 소개나 대화 예시에서 유저를 가리킬 때 |
| `@캐릭터 이름` | 서술자 구분 |
| `@` | 내레이터. 상황 설명·전개를 서술할 때 (캐릭터 설정 → 고급 설정에서 내레이터 지정) |

예시:

````
장면 제목
---
*창밖으로 비가 내린다.*
{{user}}는 **우산을 접었다.**
***
```InfoBox
시간: 밤 11시
장소: 편의점 앞
```
````

## 개발

필요: Node.js 18 이상

```bash
npm install
npm run dev        # 변경 시 자동 빌드 (dist/)
```

1. `chrome://extensions` → 개발자 모드 켜기
2. **압축해제된 확장 프로그램을 로드합니다** → `dist/` 폴더 선택
3. 코드를 고친 뒤 확장 카드의 새로고침(↻) 버튼 → zeta 탭 새로고침

| 명령 | 설명 |
|---|---|
| `npm run dev` | 감시 모드 빌드 (소스맵 포함) |
| `npm run build` | 배포용 빌드 → `dist/` |
| `npm test` | 단위 테스트 (vitest) |
| `npm run typecheck` | 타입 검사 |
| `npm run check` | 타입 검사 + 테스트 + 빌드 |
| `npm run zip` | check 후 웹 스토어 업로드용 `release/zeta-quick-command-v<버전>.zip` 생성 |

버전은 `package.json`의 `version` 하나만 고치면 빌드할 때 manifest에 반영됩니다.

## 구조

```
public/            그대로 dist/ 로 복사 (manifest, options.html, content.css)
src/
  shared/          commands.ts(기본 명령어·템플릿 확장) · render.ts(미리보기) · storage.ts
  content/         zeta 페이지에 주입되는 스크립트
    index.ts       이벤트 연결
    token.ts       "/명령어 내용" 파싱 (순수 함수, 테스트 대상)
    editor.ts      textarea/contenteditable 값 읽기·쓰기
    palette.ts     목록 + 미리보기 UI
  options/         설정 페이지
tests/             vitest 단위 테스트
scripts/           build.mjs(esbuild) · zip.mjs
docs/ROADMAP.md    개발 계획
```

## 원격 저장소 연결

```bash
git remote add origin https://github.com/hynje/zeta-quick-command.git
git push -u origin main
```
