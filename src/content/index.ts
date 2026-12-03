import { Command, DEFAULT_COMMANDS, expand } from "../shared/commands";
import { loadCommands, onCommandsChanged } from "../shared/storage";
import { Editable, getCaret, getText, isEditable, replaceText } from "./editor";
import { Palette } from "./palette";
import { findToken, matchCommands, Token } from "./token";

let commands: Command[] = DEFAULT_COMMANDS.slice();
loadCommands().then((list) => (commands = list));
onCommandsChanged((list) => (commands = list));

const palette = new Palette();
let target: Editable | null = null;
let token: Token | null = null;

function close(): void {
  token = null;
  palette.hide();
}

function update(el: Editable): void {
  const tok = findToken(getText(el), getCaret(el));
  const matches = tok ? matchCommands(commands, tok) : [];
  if (!tok || !matches.length) return close();
  const reset = el !== target || !token || token.name !== tok.name;
  target = el;
  token = tok;
  palette.show(matches, tok.input, reset);
  palette.placeNear(el);
}

function apply(): void {
  const c = palette.current;
  if (!target || !token || !c) return close();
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
  if (isEditable(e.target)) update(e.target);
}, true);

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
}, true);

const reposition = () => palette.isOpen && target && palette.placeNear(target);
window.addEventListener("resize", reposition);
window.addEventListener("scroll", reposition, true);
