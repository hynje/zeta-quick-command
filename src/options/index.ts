import { Command, DEFAULT_COMMANDS, expand, sanitize } from "../shared/commands";
import { DEFAULT_EMOJIS, parseEmojis, sanitizeEmojis } from "../shared/emoji";
import { renderPreview } from "../shared/render";
import { loadCommands, loadSettings, saveCommands, saveSettings } from "../shared/storage";

const listEl = document.getElementById("list")!;
const statusEl = document.getElementById("status")!;

function addRow(c: Partial<Command>): void {
  const row = document.createElement("div");
  row.className = "row";
  row.innerHTML =
    '<input class="n" placeholder="이름">' +
    '<input class="l" placeholder="설명">' +
    '<input class="t" placeholder="템플릿 예: *{input}*">' +
    '<button class="del" title="삭제">✕</button>' +
    '<div></div><div></div><div class="pv zqc-bubble"></div>';
  const field = (cls: string) => row.querySelector<HTMLInputElement>(cls)!;
  field(".n").value = c.name ?? "";
  field(".l").value = c.label ?? "";
  field(".t").value = c.template ?? "";
  const pv = row.querySelector(".pv")!;
  const refresh = () => (pv.innerHTML = renderPreview(expand(field(".t").value, "예시").text));
  field(".t").addEventListener("input", refresh);
  row.querySelector(".del")!.addEventListener("click", () => row.remove());
  refresh();
  listEl.appendChild(row);
}

function render(list: Command[]): void {
  listEl.innerHTML = "";
  list.forEach(addRow);
}

function collect(): Command[] {
  return sanitize(
    [...listEl.querySelectorAll(".row")].map((row) => ({
      name: row.querySelector<HTMLInputElement>(".n")!.value,
      label: row.querySelector<HTMLInputElement>(".l")!.value,
      template: row.querySelector<HTMLInputElement>(".t")!.value,
    })),
  );
}

function flash(msg: string): void {
  statusEl.textContent = msg;
  setTimeout(() => (statusEl.textContent = ""), 1800);
}

document.getElementById("add")!.addEventListener("click", () => addRow({}));
document.getElementById("reset")!.addEventListener("click", () => {
  render(DEFAULT_COMMANDS);
  flash("기본값을 불러왔습니다. 저장을 눌러 적용하세요.");
});
document.getElementById("save")!.addEventListener("click", async () => {
  const list = collect();
  await saveCommands(list);
  render(list);
  flash("저장했습니다 ✓");
});

loadCommands().then(render);

// 서식 버튼 줄 켜기/끄기: 바꾸는 즉시 저장
const toolbarOpt = document.getElementById("opt-toolbar") as HTMLInputElement;
loadSettings().then((s) => (toolbarOpt.checked = s.toolbar));
toolbarOpt.addEventListener("change", async () => {
  await saveSettings({ ...(await loadSettings()), toolbar: toolbarOpt.checked });
  flash(toolbarOpt.checked ? "서식 버튼을 켰습니다 ✓" : "서식 버튼을 껐습니다 ✓");
});

// 이모지 페이지 목록: 공백으로 구분(붙여 써도 됨). 저장하면 열린 탭에 바로 반영
const emojiOpt = document.getElementById("opt-emojis") as HTMLInputElement;
const showEmojis = (list: string[]) => (emojiOpt.value = list.join(" "));
loadSettings().then((s) => showEmojis(sanitizeEmojis(s.emojis)));
async function saveEmojis(list: string[]): Promise<void> {
  await saveSettings({ ...(await loadSettings()), emojis: list });
  showEmojis(list);
}
document.getElementById("emoji-save")!.addEventListener("click", async () => {
  const list = parseEmojis(emojiOpt.value);
  if (!list.length) return flash("이모지를 하나 이상 넣어 주세요.");
  await saveEmojis(list);
  flash(`이모지 ${list.length}개를 저장했습니다 ✓`);
});
emojiOpt.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.isComposing) document.getElementById("emoji-save")!.click();
});
document.getElementById("emoji-reset")!.addEventListener("click", async () => {
  await saveEmojis(DEFAULT_EMOJIS.slice());
  flash("기본 이모지로 되돌렸습니다 ✓");
});
