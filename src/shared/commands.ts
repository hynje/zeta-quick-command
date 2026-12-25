import type { Lang, MessageKey } from "./i18n";

export interface Command {
  /** `/` 뒤에 입력하는 이름 */
  name: string;
  /** 목록에 보이는 설명 */
  label: string;
  /** {input} = 명령어 뒤 내용, {cursor} = 변환 후 커서 위치 */
  template: string;
}

/** 언어별 기본 명령어. 이름과 순서는 모든 언어에서 같다 */
const DEFAULTS: Record<Lang, Command[]> = {
  ko: [
    { name: "act", label: "행동/지문", template: "*{input}*{cursor}" },
    { name: "say", label: "대사", template: "\"{input}\"{cursor}" },
    { name: "think", label: "속마음", template: "*('{input}')*{cursor}" },
    { name: "ooc", label: "OOC(캐릭터 밖 요청)", template: "*(OOC: {input})*{cursor}" },
    { name: "time", label: "시간 경과", template: "*시간이 흘러 {input}.*\n{cursor}" },
    { name: "scene", label: "장면 전환", template: "*[장면 전환: {input}]*\n{cursor}" },
    { name: "cont", label: "이어서 진행", template: "*(OOC: 방금 장면을 자연스럽게 이어서 진행해 줘. {input})*{cursor}" },
  ],
  en: [
    { name: "act", label: "Action / narration", template: "*{input}*{cursor}" },
    { name: "say", label: "Dialogue", template: "\"{input}\"{cursor}" },
    { name: "think", label: "Inner thoughts", template: "*('{input}')*{cursor}" },
    { name: "ooc", label: "OOC (out-of-character request)", template: "*(OOC: {input})*{cursor}" },
    { name: "time", label: "Time skip", template: "*Time passes: {input}.*\n{cursor}" },
    { name: "scene", label: "Scene change", template: "*[Scene change: {input}]*\n{cursor}" },
    { name: "cont", label: "Continue the scene", template: "*(OOC: Please continue the last scene naturally. {input})*{cursor}" },
  ],
  ja: [
    { name: "act", label: "行動・地の文", template: "*{input}*{cursor}" },
    { name: "say", label: "セリフ", template: "「{input}」{cursor}" },
    { name: "think", label: "心の声", template: "*（{input}）*{cursor}" },
    { name: "ooc", label: "OOC（キャラ外のお願い）", template: "*(OOC: {input})*{cursor}" },
    { name: "time", label: "時間経過", template: "*時間が流れ、{input}。*\n{cursor}" },
    { name: "scene", label: "場面転換", template: "*[場面転換: {input}]*\n{cursor}" },
    { name: "cont", label: "続きを進める", template: "*(OOC: 直前の場面を自然に続けてください。{input})*{cursor}" },
  ],
};

/** 1.0.1 이전에 배포한 기본 템플릿 — 예전 목록을 옮길 때 "고치지 않은 기본 명령어"를 알아보는 데만 쓴다 */
const OLD_TEMPLATES: Record<string, string> = {
  ooc: "(OOC: {input}){cursor}",
  cont: "(OOC: 방금 장면을 자연스럽게 이어서 진행해 줘. {input}){cursor}",
};

export function defaultCommands(lang: Lang): Command[] {
  return DEFAULTS[lang].map((c) => ({ ...c }));
}

/** 저장하는 값: 내가 만든 명령어와, 꺼 둔 기본 명령어 이름 */
export interface UserCommands {
  custom: Command[];
  off: string[];
}

export interface Expansion {
  text: string;
  cursor: number;
}

const strip = (s: string, mark: string) => s.split(mark).join("");

/**
 * 템플릿을 펼친다. 커서는 {cursor} 자리(없으면 끝).
 * 단, 내용 없이 적용하면(`/act` → Tab) 바로 내용을 쓸 수 있게 첫 {input} 자리(`*|*`)에 커서를 둔다.
 */
export function expand(template: string, input: string): Expansion {
  const text = template.split("{input}").join(input);
  const clean = strip(text, "{cursor}");
  const inputAt = template.indexOf("{input}");
  if (!input && inputAt !== -1) {
    return { text: clean, cursor: strip(template.slice(0, inputAt), "{cursor}").length };
  }
  const idx = text.indexOf("{cursor}");
  return { text: clean, cursor: idx === -1 ? clean.length : idx };
}

/** 이름 앞 `/`와 공백 제거 */
export function normalizeName(name: string): string {
  return name.trim().replace(/^\/+/, "").replace(/\s+/g, "");
}

/** 이름 비교용 (대소문자 무시) */
const nameKey = (name: string) => normalizeName(name).toLowerCase();

/** 이름 정리, 빈 항목 제거, 이름 중복은 앞의 것만 유지 */
export function sanitize(list: Partial<Command>[]): Command[] {
  const seen = new Set<string>();
  const out: Command[] = [];
  for (const c of list) {
    const name = normalizeName(c.name ?? "");
    const template = c.template ?? "";
    const key = name.toLowerCase();
    if (!name || !template || seen.has(key)) continue;
    seen.add(key);
    out.push({ name, label: (c.label ?? "").trim(), template });
  }
  return out;
}

/** 저장소에서 온 값 중 명령어 모양인 것만 */
function readCommands(v: unknown): Command[] {
  if (!Array.isArray(v)) return [];
  return sanitize(v.filter((c) => c && typeof c.name === "string" && typeof c.template === "string")
    .map((c) => ({ name: c.name, label: typeof c.label === "string" ? c.label : "", template: c.template })));
}

/** 저장된 값을 믿지 않고 정리. 형식이 다르면(저장한 적 없음) null */
export function parseUserCommands(v: unknown): UserCommands | null {
  const u = v as { custom?: unknown; off?: unknown } | null | undefined;
  if (!u || !Array.isArray(u.custom) || !Array.isArray(u.off)) return null;
  const off = u.off;
  return { custom: readCommands(u.custom), off: DEFAULTS.ko.map((d) => d.name).filter((n) => off.includes(n)) };
}

/**
 * 1.1.0 까지의 한 덩어리 목록(기본 + 직접 만든 것)을 나눈다.
 * 배포했던 기본값 그대로면 기본 명령어, 고쳤거나 직접 만든 것은 내 명령어, 목록에 없는(지운) 기본 명령어는 끔.
 */
export function migrateLegacy(v: unknown): UserCommands {
  const list = readCommands(v);
  if (!list.length) return { custom: [], off: [] };
  const untouched = new Set<string>();
  const custom = list.filter((c) => {
    const d = DEFAULTS.ko.find((x) => x.name === nameKey(c.name));
    if (!d || c.label !== d.label || (c.template !== d.template && c.template !== OLD_TEMPLATES[d.name])) return true;
    untouched.add(d.name);
    return false;
  });
  return { custom, off: DEFAULTS.ko.map((d) => d.name).filter((n) => !untouched.has(n)) };
}

/** 실제로 쓸 명령어: 내 명령어 → 켜진 기본 명령어. 이름이 겹치면 내 명령어만 */
export function activeCommands(user: UserCommands, lang: Lang): Command[] {
  const mine = new Set(user.custom.map((c) => nameKey(c.name)));
  return [...user.custom, ...defaultCommands(lang).filter((d) => !user.off.includes(d.name) && !mine.has(d.name))];
}

export type RowProblem = Extract<MessageKey, "errDupCustom" | "errDupDefault" | "errNoName" | "errNoTemplate">;

/** 내 명령어 줄마다 저장을 막을 문제 (없으면 null) */
export function findProblems(rows: Command[], off: string[]): (RowProblem | null)[] {
  const keys = rows.map((r) => nameKey(r.name));
  return rows.map((r, i) => {
    if (!keys[i]) return "errNoName";
    if (keys.indexOf(keys[i]) !== keys.lastIndexOf(keys[i])) return "errDupCustom";
    if (DEFAULTS.ko.some((d) => d.name === keys[i]) && !off.includes(keys[i])) return "errDupDefault";
    return r.template.trim() ? null : "errNoTemplate";
  });
}
