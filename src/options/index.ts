import { Command, defaultCommands, expand, findProblems, normalizeName, sanitize, UserCommands } from "../shared/commands";
import { DEFAULT_EMOJIS, parseEmojis, sanitizeEmojis } from "../shared/emoji";
import { browserLang, getLang, MessageKey, resolveLang, sanitizeLang, setLang, t } from "../shared/i18n";
import { escapeHtml, renderPreview } from "../shared/render";
import { readSettings, readUserCommands, saveSettings, saveUserCommands, Settings } from "../shared/storage";

const controlsEl = document.getElementById("controls") as HTMLFieldSetElement;
const defaultsEl = document.getElementById("defaults")!;
const listEl = document.getElementById("list")!;
const statusEl = document.getElementById("status")!;

/** 꺼 둔 기본 명령어 이름 (화면의 지금 상태, 저장을 눌러야 반영) */
let off = new Set<string>();
/** 마지막으로 저장된 상태 — 지금 화면과 다르면 "저장하지 않은 변경" */
let savedState = "";
/** 저장을 눌러 봤는지 — 막 추가한 빈 줄에 바로 오류를 띄우지 않으려고 */
let triedSave = false;

const rows = () => [...listEl.querySelectorAll<HTMLElement>(".row")];
const field = (row: Element, cls: string) => row.querySelector<HTMLInputElement>(cls)!;
const offList = () => defaultCommands("ko").map((d) => d.name).filter((n) => off.has(n));
const readRow = (row: Element): Command => ({
  name: field(row, ".n").value,
  label: field(row, ".l").value,
  template: field(row, ".t").value,
});
const state = () => JSON.stringify([rows().map(readRow), offList()]);

let flashTimer = 0;
/** 상태 줄: 잠깐 띄우는 안내가 없으면 저장하지 않은 변경이 있는지 보여 준다 */
function refreshStatus(): void {
  if (!flashTimer) statusEl.textContent = state() === savedState ? "" : t("unsaved");
}
function flash(msg: string, ms = 1800): void {
  clearTimeout(flashTimer);
  statusEl.textContent = msg;
  flashTimer = window.setTimeout(() => {
    flashTimer = 0;
    refreshStatus();
  }, ms);
}

/** 줄마다 문제를 다시 표시하고, 저장을 막을 문제가 있는지 돌려준다 */
function validate(): boolean {
  const list = rows();
  const problems = findProblems(list.map(readRow), offList());
  list.forEach((row, i) => {
    const p = problems[i];
    const show = p && (triedSave || p === "errDupCustom" || p === "errDupDefault");
    row.classList.toggle("bad", !!show);
    row.querySelector(".err")!.textContent = show ? t(p, { name: normalizeName(field(row, ".n").value) }) : "";
  });
  return problems.every((p) => !p);
}

function changed(): void {
  validate();
  refreshStatus();
}

/** 줄 안의 문구와 미리보기를 현재 언어로 */
function localizeRow(row: HTMLElement): void {
  field(row, ".n").placeholder = t("phName");
  field(row, ".l").placeholder = t("phLabel");
  field(row, ".t").placeholder = t("phTemplate");
  row.querySelector<HTMLElement>(".del")!.title = t("del");
  row.querySelector(".pv")!.innerHTML = renderPreview(expand(field(row, ".t").value, t("sample")).text);
}

function addRow(c: Partial<Command>): HTMLElement {
  const row = document.createElement("div");
  row.className = "row";
  row.innerHTML =
    '<input class="n"><input class="l"><input class="t"><button class="del">✕</button>' +
    '<div></div><div></div><div class="pv zqc-bubble"></div><div class="err" role="alert"></div>';
  field(row, ".n").value = c.name ?? "";
  field(row, ".l").value = c.label ?? "";
  field(row, ".t").value = c.template ?? "";
  row.addEventListener("input", () => {
    localizeRow(row);
    changed();
  });
  row.querySelector(".del")!.addEventListener("click", () => {
    row.remove();
    changed();
  });
  localizeRow(row);
  listEl.appendChild(row);
  return row;
}

/** 기본 명령어 목록 — 내용은 고칠 수 없고 켜고 끄기·복사만 */
function renderDefaults(): void {
  defaultsEl.innerHTML = "";
  for (const c of defaultCommands(getLang())) {
    const el = document.createElement("div");
    el.className = "def";
    el.dataset.name = c.name;
    el.innerHTML =
      `<label><input type="checkbox">/${c.name}</label><span class="lb">${escapeHtml(c.label)}</span>` +
      `<div class="pv zqc-bubble">${renderPreview(expand(c.template, t("sample")).text)}</div>` +
      `<button class="copy">${escapeHtml(t("copyEdit"))}</button>`;
    const box = el.querySelector("input")!;
    const setOn = (on: boolean) => {
      box.checked = on;
      if (on) off.delete(c.name);
      else off.add(c.name);
      el.classList.toggle("off", !on);
    };
    setOn(!off.has(c.name));
    box.addEventListener("change", () => {
      setOn(box.checked);
      changed();
    });
    el.querySelector(".copy")!.addEventListener("click", () => {
      setOn(false);
      // 같은 이름을 이미 만들어 뒀으면 그 줄을 고치게 한다
      const row = rows().find((r) => normalizeName(field(r, ".n").value).toLowerCase() === c.name) ?? addRow(c);
      changed();
      field(row, ".t").focus();
    });
    defaultsEl.appendChild(el);
  }
}

/** 화면 전체를 현재 언어로. 저장하지 않은 줄과 켜고 끈 상태는 그대로 둔다 */
function localize(): void {
  document.documentElement.lang = getLang();
  document.title = t("optTitle");
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n as MessageKey)));
  document.querySelectorAll<HTMLElement>("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml as MessageKey)));
  renderDefaults();
  rows().forEach(localizeRow);
  validate();
  // 떠 있던 안내는 이전 언어이므로 지운다
  clearTimeout(flashTimer);
  flashTimer = 0;
  refreshStatus();
}

document.getElementById("add")!.addEventListener("click", () => {
  field(addRow({}), ".n").focus();
  changed();
});
document.getElementById("save")!.addEventListener("click", async () => {
  if (controlsEl.disabled) return;
  triedSave = true;
  if (!validate()) return flash(t("fixErrors"), 4000);
  const saving = state();
  try {
    await saveUserCommands({ custom: sanitize(rows().map(readRow)), off: offList() });
  } catch {
    return flash(t("saveFailed"), 4000);
  }
  savedState = saving;
  triedSave = false;
  flash(t("saved"));
});

const langOpt = document.getElementById("opt-lang") as HTMLSelectElement;
const toolbarOpt = document.getElementById("opt-toolbar") as HTMLInputElement;

async function init(): Promise<void> {
  let settings: Settings, user: UserCommands;
  try {
    [settings, user] = await Promise.all([readSettings(), readUserCommands()]);
  } catch {
    setLang(resolveLang("auto", browserLang()));
    localize();
    statusEl.textContent = t("loadFailed");
    return; // 잠근 채로 둔다
  }
  langOpt.value = sanitizeLang(settings.lang);
  setLang(resolveLang(settings.lang, browserLang()));
  toolbarOpt.checked = settings.toolbar;
  showEmojis(sanitizeEmojis(settings.emojis));
  off = new Set(user.off);
  user.custom.forEach(addRow);
  savedState = state();
  localize();
  controlsEl.disabled = false;
}

/** 설정 일부만 바꿔 바로 저장. 실패하면 알리고 false */
async function updateSettings(patch: Partial<Settings>): Promise<boolean> {
  try {
    await saveSettings({ ...(await readSettings()), ...patch });
    return true;
  } catch {
    flash(t("settingFailed"), 4000);
    return false;
  }
}

// 언어: 바꾸는 즉시 적용·저장
langOpt.addEventListener("change", async () => {
  const lang = sanitizeLang(langOpt.value);
  setLang(resolveLang(lang, browserLang()));
  localize();
  await updateSettings({ lang });
});

// 서식 버튼 줄 켜기/끄기: 바꾸는 즉시 저장
toolbarOpt.addEventListener("change", async () => {
  if (await updateSettings({ toolbar: toolbarOpt.checked })) flash(t(toolbarOpt.checked ? "toolbarOn" : "toolbarOff"));
});

// 이모지 페이지 목록: 공백으로 구분(붙여 써도 됨). 저장하면 열린 탭에 바로 반영
const emojiOpt = document.getElementById("opt-emojis") as HTMLInputElement;
const showEmojis = (list: string[]) => (emojiOpt.value = list.join(" "));
async function saveEmojis(list: string[]): Promise<boolean> {
  const ok = await updateSettings({ emojis: list });
  if (ok) showEmojis(list);
  return ok;
}
document.getElementById("emoji-save")!.addEventListener("click", async () => {
  const list = parseEmojis(emojiOpt.value);
  if (!list.length) return flash(t("emojiEmpty"));
  if (await saveEmojis(list)) flash(t("emojiSaved", { n: list.length }));
});
emojiOpt.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.isComposing) document.getElementById("emoji-save")!.click();
});
document.getElementById("emoji-reset")!.addEventListener("click", async () => {
  if (await saveEmojis(DEFAULT_EMOJIS.slice())) flash(t("emojiResetDone"));
});

init();
