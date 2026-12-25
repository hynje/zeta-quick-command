import { activeCommands, Command, expand, UserCommands } from "../shared/commands";
import { insertAtSelection, sanitizeEmojis } from "../shared/emoji";
import { applyFormat } from "../shared/format";
import { browserLang, getLang, resolveLang, setLang } from "../shared/i18n";
import { DEFAULT_SETTINGS, loadSettings, loadUserCommands, onSettingsChanged, onUserCommandsChanged, Settings } from "../shared/storage";
import { Editable, getCaret, getSelection, getText, isChatHost, isEditable, isSendDisabled, replaceText } from "./editor";
import { Palette } from "./palette";
import { hideForOutput, Toolbar } from "./toolbar";
import { completeName, findToken, isMentionAtCaret, matchCommands, shouldComplete, Token } from "./token";

// 화면을 만들기 전에 크롬 언어로 시작하고, 설정을 읽으면 고른 언어로 바꾼다
setLang(resolveLang("auto", browserLang()));

let user: UserCommands = { custom: [], off: [] };
let commands: Command[] = activeCommands(user, getLang());
function useCommands(u: UserCommands): void {
  user = u;
  commands = activeCommands(user, getLang());
}
loadUserCommands().then(useCommands);
onUserCommandsChanged(useCommands);

let settings: Settings = { ...DEFAULT_SETTINGS };
function useSettings(s: Settings): void {
  settings = s;
  const lang = resolveLang(s.lang, browserLang());
  if (lang !== getLang()) {
    setLang(lang);
    useCommands(user);
    toolbar.refreshLang();
    palette.refreshLang();
    // 열려 있는 팝업의 명령어 설명·미리보기도 새 언어로
    if (palette.isOpen && target) update(target);
  }
  toolbar.setEmojis(sanitizeEmojis(s.emojis));
  refreshToolbar();
}
loadSettings().then(useSettings);
onSettingsChanged(useSettings);

const palette = new Palette();
const toolbar = new Toolbar();
let target: Editable | null = null;
let token: Token | null = null;
/** 서식 버튼 줄이 붙어 있는 입력창 */
let focused: Editable | null = null;

/** 채팅 입력창(zeta 채팅 iframe 안)에서만 — 검색창·프로필 폼 등엔 띄우지 않음 */
const chatFrame = isChatHost(location.hostname);

/**
 * 버튼 줄 표시 여부: 채팅 iframe 이고, 설정이 켜져 있고, `/` 팝업이 닫혀 있고, zeta 의 `@` 서술자 선택 중이 아니고,
 * zeta 가 답을 출력하는 중이 아닐 때 (출력 중엔 숨겨 새로 나오는 글을 가리지 않게. 단 그 사이 입력을 시작하면 보임)
 */
function refreshToolbar(): void {
  const el = focused;
  if (!el || !chatFrame || !settings.toolbar || palette.isOpen) return toolbar.hide();
  const text = getText(el);
  if (hideForOutput({ sendDisabled: isSendDisabled(), hasText: text.length > 0 }) || isMentionAtCaret(text, getCaret(el))) {
    toolbar.hide();
    return;
  }
  toolbar.showFor(el);
}

toolbar.onPick = (pick) => {
  const el = focused;
  if (!el) return;
  const [s, e] = getSelection(el);
  const text = getText(el);
  const r = pick.type === "format" ? applyFormat(text, s, e, pick.kind) : insertAtSelection(text, s, e, pick.char);
  replaceText(el, r.text, r.selStart, r.selEnd);
  refreshToolbar();
};

function close(): void {
  token = null;
  palette.hide();
  refreshToolbar();
}

function update(el: Editable): void {
  const tok = findToken(getText(el), getCaret(el));
  const matches = tok ? matchCommands(commands, tok) : [];
  if (!tok || !matches.length) return close();
  const reset = el !== target || !token || token.name !== tok.name;
  target = el;
  token = tok;
  palette.show(matches, tok.input, reset, tok.nameDone ? "input" : "name");
  palette.placeNear(el);
}

/**
 * Tab/Enter·클릭: 이름 입력 중이면 `/이름 ` 까지만 넣고 팝업 유지(이어서 쓰는 내용을 미리보기),
 * 이름 뒤에 공백이 있으면(또는 내용 자리가 없는 명령어면) 템플릿으로 변환하고 닫는다
 */
function apply(): void {
  const c = palette.current;
  if (!target || !token || !c) return close();
  if (shouldComplete(token, c)) {
    const r = completeName(getText(target), token, c.name);
    // 입력창이 바뀌면 input 이벤트 → update() 가 내용 단계 팝업으로 다시 그림
    replaceText(target, r.text, r.caret);
    update(target);
    return;
  }
  const exp = expand(c.template, token.input);
  const text = getText(target);
  const before = text.slice(0, token.start);
  const after = text.slice(token.end);
  close();
  replaceText(target, before + exp.text + after, before.length + exp.cursor);
}

palette.onPick = (i) => {
  palette.selected = i;
  apply();
};

document.addEventListener("input", (e) => {
  if (isEditable(e.target)) {
    update(e.target);
    focused = e.target;
    refreshToolbar();
  }
}, true);

document.addEventListener("focusin", (e) => {
  if (isEditable(e.target)) {
    focused = e.target;
    refreshToolbar();
  }
}, true);

// 커서만 옮긴 경우(@ 앞뒤로 이동 등)에도 표시 여부 다시 판단
for (const type of ["keyup", "click"]) {
  document.addEventListener(type, (e) => {
    if (e.target === focused) refreshToolbar();
  }, true);
}

document.addEventListener("keydown", (e) => {
  if (!palette.isOpen || e.target !== target || e.isComposing) return;
  switch (e.key) {
    case "ArrowDown": palette.move(1); break;
    case "ArrowUp": palette.move(-1); break;
    case "Tab": apply(); break;
    case "Enter": if (e.shiftKey) return; apply(); break; // Enter 로 메시지가 전송되지 않게 가로챔
    case "Escape": close(); break;
    default: return;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
}, true);

document.addEventListener("focusout", (e) => {
  if (e.target === target) setTimeout(close, 100);
  if (e.target === focused) {
    setTimeout(() => {
      if (document.activeElement !== focused) {
        focused = null;
        toolbar.hide();
      }
    }, 100);
  }
}, true);

const reposition = () => {
  if (palette.isOpen && target) palette.placeNear(target);
  toolbar.reposition();
};
window.addEventListener("resize", reposition);
window.addEventListener("scroll", reposition, true);
// zeta 아이콘 줄이 애니메이션으로 나타나면 다 나타난 뒤 위치를 다시 잰다
document.addEventListener("transitionend", reposition, true);
document.addEventListener("animationend", reposition, true);

// zeta 가 출력을 시작·끝내면(보내기 버튼 disabled 변화, 아이콘 줄 생김·사라짐) 입력하지 않고 있어도 바로 반영.
// 출력 중엔 변화가 잦으므로 한 프레임에 한 번만 다시 판단. 확장 자체 UI 의 변화는 무시(배치 → 변화 → 배치 반복 방지)
const ownUi = (n: Node) => toolbar.root.contains(n) || palette.root.contains(n);
if (chatFrame && typeof MutationObserver === "function") {
  let pending = 0;
  new MutationObserver((list) => {
    if (pending || !focused || list.every((m) => ownUi(m.target))) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      refreshToolbar();
    });
  }).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden", "disabled"],
  });
}
