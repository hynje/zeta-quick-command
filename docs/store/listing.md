# 크롬 웹 스토어 등록 자료

- 스토어 주소: https://chromewebstore.google.com/detail/jllplkpfmbfmhjljdkcglfddbmagpdhl (v1.0.0, 2026-12-11 게시)
- 새 버전: 대시보드 → 패키지에 새 zip 업로드 → 제출. 업데이트도 매번 검토를 거친다(권한을 늘리면 더 오래 걸리고 기존 사용자에게 권한 동의를 다시 받음).

개발자 대시보드(https://chrome.google.com/webstore/devconsole)에 붙여 넣을 글과 그림을 모아 둔 문서. 버전이 바뀌어 기능이 달라지면 함께 고친다.

- 업로드 파일: `npm run zip` → `release/zeta-quick-command-v<버전>.zip`
- 이미지: `docs/store/` (원본 SVG → `npm run store-images` 로 PNG)

---

## 1. 스토어 등록정보 (Store listing)

### 이름 · 요약
manifest 에서 자동으로 들어간다. 대시보드에서 따로 고칠 수 없다.

1.2.0 부터 이름·요약은 `public/_locales/<언어>/messages.json` 에서 언어별로 들어간다. 기본 언어(`default_locale`)는 영어.

- 이름: `빠른 명령어 for zeta` / `Quick Commands for zeta` / `クイックコマンド for zeta`
- 요약(132자 이하): `zeta 채팅창에서 /명령어와 서식 버튼으로 빠르게 입력하고, 보내기 전에 zeta 화면 그대로 미리 봅니다. (비공식 확장)`

### 설명 (Description)
스토어는 마크다운을 그리지 않으므로 일반 텍스트로 붙여 넣는다. 아래 상자 안 내용을 그대로 복사.

```text
zeta(zeta-ai.io) 채팅에서 지문·대사·속마음·OOC를 일일이 기호로 치지 않아도 되게 도와주는 확장 프로그램입니다. 보내기 전에 zeta 화면과 같은 모양으로 미리 볼 수 있습니다.

※ zeta 공식 프로그램이 아닌 개인이 만든 비공식 확장입니다.

■ /명령어로 빠르게 입력
입력창에 / 를 치면 입력 상자 바로 위에 작은 명령어 목록이 뜹니다. zeta 글을 가리지 않게 한 줄 카드로 미리 보여 줍니다.
· /act 미소 짓는다 → *미소 짓는다*
· /say 안녕 → "안녕"
· /think 속마음 → *('속마음')*
· /ooc 좀 더 길게 → *(OOC: 좀 더 길게)*
· /time, /scene, /cont — 시간 경과, 장면 전환, 이어서 진행
방향키로 고르고 Tab/Enter 를 누르면 이름이 채워지고, 내용을 쓴 뒤 다시 Tab/Enter 를 누르면 변환됩니다. 메시지는 전송되지 않으니 확인하고 보내면 됩니다. Ctrl/Cmd+Z 로 되돌릴 수 있습니다.

■ 보내기 전에 미리보기
zeta 와 같은 방식(마크다운)으로 그린 미리보기를 보여 줍니다. 기울임·볼드·제목·인용·InfoBox 상태창·{{user}} 표시까지 실제 채팅에서 보일 모양 그대로 확인하세요.

■ 서식 버튼 줄
입력창 위에 B · I · S · H · 구분선 · 인용 · 볼드기울임 · 확대 버튼이 뜹니다. zeta 가 답을 쓰는 동안에는 숨어서 글을 가리지 않습니다. 글자를 선택하고 누르면 그 부분만 감싸고, 여러 줄에도 한 번에 적용됩니다. 목록·칸·코드 블록은 ⋯ 메뉴에 있습니다.

■ 이모지 버튼
버튼 줄 오른쪽 아이콘을 누르면 자주 쓰는 이모지 줄로 바뀝니다. 누르면 커서 위치에 바로 들어갑니다. 이모지 목록은 설정에서 바꿀 수 있습니다.

■ 나만의 명령어
툴바의 확장 아이콘을 누르면 설정이 열립니다. 명령어를 직접 만들거나 기본 명령어를 복사해서 고칠 수 있고, 미리보기가 바로 보입니다. 화면 언어는 한국어·영어·일본어 중에서 고를 수 있습니다. 설정은 같은 구글 계정의 크롬끼리 동기화됩니다.

■ 개인정보
· 요청 권한은 storage(설정 저장) 하나뿐입니다.
· zeta 화면과 zeta 채팅창 안에서만 동작합니다.
· 채팅 내용을 어디에도 보내거나 저장하지 않습니다. 저장하는 것은 명령어 목록과 설정뿐입니다.

소스 코드와 사용 설명: https://github.com/hynje/zeta-quick-command
문의·버그 제보: https://github.com/hynje/zeta-quick-command/issues
```

### 영어·일본어 설명 (1.2.0 제출 때 추가)
새 zip 을 올린 뒤 대시보드 스토어 등록정보에서 언어를 바꿔 가며 각각 붙여 넣는다. 한국어 설명도 한국어 칸에 있는지 확인한다. 스크린샷은 한국어 화면 그대로다.

**English**
```text
Quick Commands for zeta helps you write in zeta (zeta-ai.io) chat without typing the symbols for narration, dialogue, thoughts and OOC by hand. You can preview how a message will look before you send it.

* This is an unofficial extension made by an individual. It is not affiliated with zeta.

■ Type faster with /commands
Type / in the chat box to open a small command list just above it.
· /act smiles → *smiles*
· /say Hello → "Hello"
· /think I knew it → *('I knew it')*
· /ooc make it longer → *(OOC: make it longer)*
· /time, /scene, /cont: time skip, scene change, continue the scene
Pick a command with the arrow keys and press Tab/Enter to fill in its name. Write your text, then press Tab/Enter again to convert it. Nothing is sent until you send it. Undo with Ctrl/Cmd+Z.

■ Preview before you send
See italics, bold, headings, quotes, InfoBox status cards and {{user}} in a chat-style preview.

■ Formatting buttons
Bold, italic, strikethrough, heading, divider, quote and more sit above the chat box. Select text and press a button to format just that part. The buttons hide while zeta is writing a reply.

■ Emoji buttons
Switch the button row to your favorite emoji and insert them with one click. You can edit the list in settings.

■ Your own commands
Click the extension icon to open settings. Create your own commands, or copy a built-in one and edit it. The interface is available in English, Korean and Japanese. Settings sync between Chrome browsers signed in to the same Google account.

■ Privacy
· The only permission requested is storage, for saving your settings.
· It runs only on zeta and inside the zeta chat box.
· Your chats are never sent anywhere or saved. Only your commands and settings are stored.

Source code and guide (Korean): https://github.com/hynje/zeta-quick-command
Questions and bug reports: https://github.com/hynje/zeta-quick-command/issues
```

**日本語**
```text
zeta（zeta-ai.io）のチャットで、地の文・セリフ・心の声・OOCの記号を毎回手で入力しなくて済むようにする拡張機能です。送信前に、メッセージの見た目を確認できます。

※ 個人が作成した非公式の拡張機能です。zetaの公式プログラムではありません。

■ /コマンドですばやく入力
入力欄に / を入力すると、すぐ上に小さなコマンド一覧が表示されます。
· /act 微笑む → *微笑む*
· /say こんにちは → 「こんにちは」
· /think やっぱり → *（やっぱり）*
· /ooc もう少し長く → *(OOC: もう少し長く)*
· /time、/scene、/cont：時間経過、場面転換、続きを進める
矢印キーで選んで Tab/Enter を押すとコマンド名が入ります。内容を書いてもう一度 Tab/Enter を押すと変換されます。自分で送信するまでメッセージは送られません。Ctrl/Cmd+Z で元に戻せます。

■ 送信前にプレビュー
斜体・太字・見出し・引用・InfoBoxのステータス・{{user}} を、チャットに近い見た目で確認できます。

■ 書式ボタン
太字・斜体・取り消し線・見出し・区切り線・引用などのボタンが入力欄の上に表示されます。文字を選択して押すと、その部分だけに書式が付きます。zetaが返信を書いている間は隠れます。

■ 絵文字ボタン
ボタンの列を絵文字に切り替えて、ワンクリックで入力できます。絵文字の一覧は設定で変更できます。

■ 自分だけのコマンド
拡張機能のアイコンを押すと設定が開きます。コマンドを新しく作ったり、基本コマンドをコピーして編集したりできます。表示言語は日本語・英語・韓国語から選べます。設定は同じGoogleアカウントのChrome間で同期されます。

■ プライバシー
· 必要な権限は storage（設定の保存）だけです。
· zetaの画面とzetaのチャット欄でのみ動作します。
· チャットの内容を送信・保存することはありません。保存するのはコマンドと設定だけです。

ソースコードと使い方（韓国語）：https://github.com/hynje/zeta-quick-command
お問い合わせ・不具合の報告：https://github.com/hynje/zeta-quick-command/issues
```

### 카테고리 · 언어
- 카테고리: **생산성 → 도구** (Productivity → Tools)
- 언어: **한국어** + 영어·일본어 소개 글(1.2.0 부터)

### 그래픽 자료
| 칸 | 크기 | 파일 | 필수 |
|---|---|---|---|
| 스토어 아이콘 | 128×128 | `public/icons/icon128.png` | 필수 |
| 스크린샷 | 1280×800 (1~5장) | `docs/store/screenshot-1~5.png` (① `/` 명령어 목록 ② 한 줄 미리보기 카드 ③ 서식 버튼 ④ 이모지 ⑤ 설정 — 이 순서로 올림) | 최소 1장 |
| 작은 프로모션 타일 | 440×280 | `docs/store/promo-small.png` | 필수 |
| 마키 프로모션 타일 | 1400×560 | `docs/store/promo-marquee.png` | 선택 |

- 모든 그림은 흰 바탕의 단순한 구성(그라데이션·빛 효과 없음, 2026-12-10 사용자 요청). 원본은 같은 이름의 SVG, 화면 캡처는 `docs/store/src/`(사용자 크롬 캡처에서 주소창·프로필이 안 보이게 잘라 냄. 설정 화면 `settings.png` 는 1.2.0 부터 빌드된 `options.html` 을 예시 명령어와 함께 별도 크롬으로 찍은 것).
- 다시 만들기: `npm run store-images`

### 추가 항목
- 공식 URL: 없음 (선택하지 않음)
- 홈페이지 URL: `https://github.com/hynje/zeta-quick-command`
- 지원 URL: `https://github.com/hynje/zeta-quick-command/issues`
- 성인용 콘텐츠: 아니요

---

## 2. 개인정보 보호 관행 (Privacy practices)

### 단일 목적 (Single purpose)
```text
zeta(zeta-ai.io) 채팅 입력창에서 /명령어와 서식·이모지 버튼으로 메시지 서식을 빠르게 입력하고, 보내기 전에 zeta 화면과 같은 모양으로 미리 보여 주는 입력 도우미입니다.
```

### 권한 사유 (Permission justification)

**storage**
```text
사용자가 만든 명령어 목록과 설정(언어, 서식 버튼 표시 여부, 이모지 목록)을 chrome.storage.sync 에 저장해, 다시 열어도 유지되고 사용자의 크롬끼리 동기화되게 하기 위해 사용합니다. 그 밖의 데이터는 저장하지 않습니다.
```

**호스트 권한** (content script 가 실행되는 주소: `zeta-ai.io`, `*.zeta-ai.io`, `frame.pingpong.ai`)
```text
이 확장은 zeta 채팅 화면에서만 동작합니다. zeta-ai.io 는 zeta 사이트이고, frame.pingpong.ai 는 zeta 가 채팅 목록과 입력창을 띄우는 iframe 주소입니다. 입력창에 /명령어 팝업·미리보기와 서식 버튼 줄을 표시하고, 사용자가 고른 서식을 입력창 글에 넣기 위해 이 주소들에서만 content script 를 실행합니다. 페이지 내용을 외부로 보내지 않습니다.
```

### 원격 코드 사용 (Remote code)
- **아니요, 원격 코드를 사용하지 않습니다.**
- 사유 칸이 나오면: `모든 코드는 확장 패키지에 포함되어 있으며 외부에서 스크립트를 불러오거나 eval 을 사용하지 않습니다.`

### 데이터 사용 (Data usage)
수집하는 사용자 데이터 항목: **모두 체크하지 않음**
(개인 식별 정보, 건강, 금융·결제, 인증 정보, 개인 커뮤니케이션, 위치, 웹 기록, 사용자 활동, 웹사이트 콘텐츠 — 전부 해당 없음)

> 입력창 글은 미리보기를 그리려고 그 자리에서 읽기만 하고 어디에도 보내거나 저장하지 않으므로 "수집"에 해당하지 않는다. 저장하는 명령어·설정은 사용자 자신의 크롬 동기화 저장소에만 있고 개발자가 받지 않는다.

아래 세 가지 인증에 **모두 체크**:
- 승인된 사용 사례 외의 목적으로 제3자에게 사용자 데이터를 판매하거나 전송하지 않습니다.
- 항목의 단일 목적과 관련 없는 목적으로 사용자 데이터를 사용하거나 전송하지 않습니다.
- 신용도를 판단하거나 대출 목적으로 사용자 데이터를 사용하거나 전송하지 않습니다.

### 개인정보처리방침 URL
```text
https://github.com/hynje/zeta-quick-command/blob/main/PRIVACY.md
```

---

## 3. 배포 (Distribution)
- 결제: 무료
- 공개 범위: 처음엔 **비공개(Unlisted)** 로 올려 링크로 설치해 확인한 뒤 **공개(Public)** 로 바꾸는 것을 권장
- 지역: 모든 지역
