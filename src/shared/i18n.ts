// 화면 문구와 현재 언어. 문구를 더할 때는 ko 에 키를 넣으면 en·ja 에 빠진 것을 타입 검사가 알려 준다.

export type Lang = "ko" | "en" | "ja";
/** 설정값: auto = 크롬 화면 언어를 따름 */
export type LangSetting = "auto" | Lang;

const ko = {
  // 채팅창
  keyLabel: "↵ 변환",
  keyTitle: "Tab 또는 Enter 로 변환 · Esc 닫기",
  more: "더보기",
  pageEmoji: "이모지",
  pageFormat: "서식",
  infobox: "상태창",
  bold: "볼드 **텍스트**",
  italic: "상황 설명(기울임) *텍스트*",
  strike: "취소선 ~텍스트~",
  heading: "제목 # (누를 때마다 # → ## → ### → 없음)",
  divider: "구분선 ***",
  quote: "인용 >텍스트",
  boldItalic: "볼드+기울임 ***텍스트***",
  enlarge: "확대체 (다음 줄에 ---)",
  enlargeLabel: "확대",
  list: "목록 * 텍스트",
  inlineCode: "사각형 칸 `텍스트`",
  codeBlock: "둥근 사각형 ```텍스트```",
  // 설정 화면
  appName: "빠른 명령어 for zeta",
  optTitle: "빠른 명령어 for zeta 설정",
  /** HTML 로 넣는 유일한 문구 */
  optDesc:
    "채팅창에 <code>/act 웃는다</code>처럼 입력 → Tab/Enter로 변환. " +
    "템플릿에서 <code>{input}</code>은 명령어 뒤 내용, <code>{cursor}</code>는 변환 후 커서 위치입니다.",
  optLang: "언어",
  optLangAuto: "자동",
  optToolbar: "입력창 위 서식 버튼 표시",
  optEmojis: "버튼 줄 이모지",
  save: "저장",
  emojiReset: "기본값",
  secDefault: "기본 명령어",
  secCustom: "내 명령어",
  copyEdit: "복사해서 수정",
  add: "+ 명령어 추가",
  phName: "이름",
  phLabel: "설명",
  phTemplate: "템플릿 예: *{input}*",
  del: "삭제",
  sample: "예시",
  saved: "저장했습니다 ✓",
  unsaved: "저장하지 않은 변경이 있습니다",
  fixErrors: "저장하지 못했습니다. 표시된 줄을 고쳐 주세요.",
  saveFailed: "저장하지 못했습니다. 명령어가 너무 많거나 길 수 있습니다.",
  settingFailed: "설정을 저장하지 못했습니다. 다시 시도해 주세요.",
  loadFailed: "저장된 내용을 불러오지 못했습니다. 설정을 닫았다가 다시 열어 주세요.",
  errDupCustom: "/{name} 이름이 겹쳐요",
  errDupDefault: "켜져 있는 기본 명령어 /{name} 와 겹쳐요",
  errNoName: "이름을 넣어 주세요",
  errNoTemplate: "템플릿을 넣어 주세요",
  toolbarOn: "서식 버튼을 켰습니다 ✓",
  toolbarOff: "서식 버튼을 껐습니다 ✓",
  emojiEmpty: "이모지를 하나 이상 넣어 주세요.",
  emojiSaved: "이모지 {n}개를 저장했습니다 ✓",
  emojiResetDone: "기본 이모지로 되돌렸습니다 ✓",
};

export type MessageKey = keyof typeof ko;

const en: Record<MessageKey, string> = {
  keyLabel: "↵ Convert",
  keyTitle: "Tab or Enter to convert · Esc to close",
  more: "More",
  pageEmoji: "Emoji",
  pageFormat: "Formatting",
  infobox: "Status",
  bold: "Bold **text**",
  italic: "Narration (italic) *text*",
  strike: "Strikethrough ~text~",
  heading: "Heading # (each click: # → ## → ### → none)",
  divider: "Divider ***",
  quote: "Quote >text",
  boldItalic: "Bold + italic ***text***",
  enlarge: "Large text (--- on the next line)",
  enlargeLabel: "A+",
  list: "List * text",
  inlineCode: "Box `text`",
  codeBlock: "Rounded box ```text```",
  appName: "Quick Commands for zeta",
  optTitle: "Quick Commands for zeta settings",
  optDesc:
    "Type something like <code>/act smiles</code> in the chat, then press Tab/Enter to convert it. " +
    "In templates, <code>{input}</code> is the text after the command and <code>{cursor}</code> is where the cursor goes.",
  optLang: "Language",
  optLangAuto: "Auto",
  optToolbar: "Show formatting buttons above the input",
  optEmojis: "Emoji buttons",
  save: "Save",
  emojiReset: "Default",
  secDefault: "Built-in commands",
  secCustom: "My commands",
  copyEdit: "Copy & edit",
  add: "+ Add command",
  phName: "Name",
  phLabel: "Description",
  phTemplate: "Template, e.g. *{input}*",
  del: "Delete",
  sample: "example",
  saved: "Saved ✓",
  unsaved: "Unsaved changes",
  fixErrors: "Not saved. Fix the marked rows.",
  saveFailed: "Could not save. There may be too many commands, or they may be too long.",
  settingFailed: "Could not save this setting. Please try again.",
  loadFailed: "Could not load your saved data. Close settings and open it again.",
  errDupCustom: "/{name} is used more than once",
  errDupDefault: "/{name} is already an active built-in command",
  errNoName: "Enter a name",
  errNoTemplate: "Enter a template",
  toolbarOn: "Formatting buttons on ✓",
  toolbarOff: "Formatting buttons off ✓",
  emojiEmpty: "Enter at least one emoji.",
  emojiSaved: "Emoji saved: {n} ✓",
  emojiResetDone: "Default emoji restored ✓",
};

const ja: Record<MessageKey, string> = {
  keyLabel: "↵ 変換",
  keyTitle: "Tab または Enter で変換・Esc で閉じる",
  more: "もっと見る",
  pageEmoji: "絵文字",
  pageFormat: "書式",
  infobox: "ステータス",
  bold: "太字 **テキスト**",
  italic: "状況説明（斜体） *テキスト*",
  strike: "取り消し線 ~テキスト~",
  heading: "見出し #（押すたびに # → ## → ### → なし）",
  divider: "区切り線 ***",
  quote: "引用 >テキスト",
  boldItalic: "太字＋斜体 ***テキスト***",
  enlarge: "拡大文字（次の行に ---）",
  enlargeLabel: "拡大",
  list: "リスト * テキスト",
  inlineCode: "四角い枠 `テキスト`",
  codeBlock: "角丸の枠 ```テキスト```",
  appName: "クイックコマンド for zeta",
  optTitle: "クイックコマンド for zeta 設定",
  optDesc:
    "チャット欄に <code>/act 笑う</code> のように入力し、Tab/Enter で変換します。" +
    "テンプレートの <code>{input}</code> はコマンドの後の内容、<code>{cursor}</code> は変換後のカーソル位置です。",
  optLang: "言語",
  optLangAuto: "自動",
  optToolbar: "入力欄の上に書式ボタンを表示",
  optEmojis: "絵文字ボタン",
  save: "保存",
  emojiReset: "初期値",
  secDefault: "基本コマンド",
  secCustom: "マイコマンド",
  copyEdit: "コピーして編集",
  add: "＋ コマンドを追加",
  phName: "名前",
  phLabel: "説明",
  phTemplate: "テンプレート 例: *{input}*",
  del: "削除",
  sample: "例",
  saved: "保存しました ✓",
  unsaved: "保存していない変更があります",
  fixErrors: "保存できませんでした。エラーのある行を修正してください。",
  saveFailed: "保存できませんでした。コマンドが多すぎるか、長すぎる可能性があります。",
  settingFailed: "設定を保存できませんでした。もう一度お試しください。",
  loadFailed: "保存した内容を読み込めませんでした。設定を閉じて、もう一度開いてください。",
  errDupCustom: "/{name} の名前が重複しています",
  errDupDefault: "有効な基本コマンド /{name} と重複しています",
  errNoName: "名前を入力してください",
  errNoTemplate: "テンプレートを入力してください",
  toolbarOn: "書式ボタンを表示しました ✓",
  toolbarOff: "書式ボタンを非表示にしました ✓",
  emojiEmpty: "絵文字を1つ以上入力してください。",
  emojiSaved: "絵文字を{n}個保存しました ✓",
  emojiResetDone: "絵文字を初期値に戻しました ✓",
};

export const MESSAGES: Record<Lang, Record<MessageKey, string>> = { ko, en, ja };

const isLang = (v: unknown): v is Lang => v === "ko" || v === "en" || v === "ja";

/** 저장된 값을 믿지 않고 정리 — 없거나 모르는 값이면 자동 */
export function sanitizeLang(v: unknown): LangSetting {
  return isLang(v) ? v : "auto";
}

/** 실제로 쓸 언어: 고른 언어 → 크롬 화면 언어 → 영어 */
export function resolveLang(setting: unknown, uiLang: string): Lang {
  if (isLang(setting)) return setting;
  const base = uiLang.toLowerCase().split(/[-_]/)[0];
  return isLang(base) ? base : "en";
}

/** 크롬 화면 언어 */
export function browserLang(): string {
  try {
    return chrome.i18n.getUILanguage();
  } catch {
    return navigator.language; // 확장 컨텍스트가 무효화된 경우
  }
}

let current: Lang = "ko";
export const getLang = (): Lang => current;
export function setLang(lang: Lang): void {
  current = lang;
}

/** 현재 언어의 문구. vars 로 넘긴 이름의 `{이름}` 자리만 바꾼다 */
export function t(key: MessageKey, vars: Record<string, string | number> = {}): string {
  return MESSAGES[current][key].replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
